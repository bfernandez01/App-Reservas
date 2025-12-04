const Factura = require('../models/factura.model');
const Mesa = require('../models/mesa.model');
const { sendPaymentEmail } = require('../utils/mailer');
const { buildFacturaPdf } = require('../utils/invoicePdf');

const syncMesaByFacturas = async (mesaId) => {
  if (!mesaId) return;
  const pendientes = await Factura.countDocuments({ mesa: mesaId, estadoPago: 'PENDIENTE' });
  await Mesa.findByIdAndUpdate(mesaId, { estado: pendientes === 0 ? 'LIBRE' : 'OCUPADA' });
};

const recalcEstadoPago = (factura) => {
  const totalPagos = (factura.pagos || []).reduce((sum, p) => sum + (p.monto || 0), 0);
  factura.estadoPago = totalPagos >= factura.montoTotal ? 'PAGADA' : 'PENDIENTE';
};

const buildPrintableFactura = (factura) => {
  const totalPagado = (factura.pagos || []).reduce((sum, p) => sum + Number(p.monto || 0), 0);
  const saldo = Math.max(0, Number(factura.montoTotal || 0) - totalPagado);
  const pagosRows = (factura.pagos || [])
    .map(
      (p, idx) => `
        <tr>
          <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${idx + 1}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${p.metodo || 'N/A'}${p.referencia ? ' (' + p.referencia + ')' : ''}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:right;">$${Number(p.monto || 0).toFixed(2)}</td>
        </tr>`
    )
    .join('') || '<tr><td colspan="3" style="padding:8px;text-align:center;">Sin pagos</td></tr>';

  const mesaNombre = factura.mesa?.nombre || factura.mesa || '';
  const clienteNombre = factura.cliente?.nombre || factura.cliente?.email || '';
  const fecha = new Date().toLocaleString();

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Factura</title>
<style>
  body { font-family: Arial, sans-serif; color:#0f172a; margin:0; padding:16px; }
  .card { max-width:520px; margin:0 auto; border:1px solid #e2e8f0; border-radius:10px; padding:16px; }
  h1 { margin:0 0 6px; font-size:22px; }
  .muted { color:#475569; font-size:13px; margin:0; }
  table { width:100%; border-collapse:collapse; margin-top:14px; }
</style></head>
<body>
  <div class="card">
    <h1>Factura pagada</h1>
    <p class="muted">Fecha: ${fecha}</p>
    <p>Mesa: <strong>${mesaNombre}</strong>${clienteNombre ? ' · Cliente: ' + clienteNombre : ''}</p>
    <p>Monto total: <strong>$${Number(factura.montoTotal || 0).toFixed(2)}</strong></p>
    <table>
      <thead>
        <tr>
          <th style="text-align:left;padding:6px 8px;border-bottom:1px solid #e2e8f0;">#</th>
          <th style="text-align:left;padding:6px 8px;border-bottom:1px solid #e2e8f0;">Metodo</th>
          <th style="text-align:right;padding:6px 8px;border-bottom:1px solid #e2e8f0;">Monto</th>
        </tr>
      </thead>
      <tbody>${pagosRows}</tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="padding:8px 8px;text-align:right;">Total pagado</td>
          <td style="padding:8px 8px;text-align:right;"><strong>$${totalPagado.toFixed(2)}</strong></td>
        </tr>
        <tr>
          <td colspan="2" style="padding:8px 8px;text-align:right;">Saldo</td>
          <td style="padding:8px 8px;text-align:right;"><strong>$${saldo.toFixed(2)}</strong></td>
        </tr>
      </tfoot>
    </table>
    <p style="margin-top:14px;font-size:13px;">Gracias por su pago.</p>
  </div>
</body></html>`;
};

// GET /facturas
const getFacturas = async (_req, res) => {
  try {
    const facturas = await Factura.find().populate('mesa cliente').lean();
    res.json(facturas);
  } catch (error) {
    console.error('[facturas:list] error', error);
    res.status(500).json({ message: 'Error getting facturas' });
  }
};

// GET /facturas/:id/pdf
const getFacturaPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const factura = await Factura.findById(id).populate('mesa cliente');
    if (!factura) return res.status(404).json({ message: 'Factura not found' });

    const total = Number(factura.montoTotal || 0);
    const subtotal = Number((total / 1.18).toFixed(2));
    const itbis = Number((total - subtotal).toFixed(2));

    const pdfBuffer = await buildFacturaPdf({
      factura,
      mesaNombre: factura.mesa?.nombre || '',
      subtotal,
      itbis,
      total,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=factura-${factura._id}.pdf`);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('[facturas:pdf] error', error);
    res.status(500).json({ message: 'Error generating pdf' });
  }
};

// POST /facturas
const createFactura = async (req, res) => {
  try {
    const { mesa, cliente, correoCliente, montoTotal, estadoPago, pagos, nota } = req.body;
    const factura = await Factura.create({ mesa, cliente, correoCliente, montoTotal, estadoPago, pagos, nota });
    await syncMesaByFacturas(mesa);
    res.status(201).json(factura);
  } catch (error) {
    console.error('[facturas:create] error', error);
    res.status(500).json({ message: 'Error creating factura' });
  }
};

// PUT /facturas/:id
const updateFactura = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Factura.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Factura not found' });
    recalcEstadoPago(updated);
    await updated.save();
    await syncMesaByFacturas(updated.mesa);
    res.json(updated);
  } catch (error) {
    console.error('[facturas:update] error', error);
    res.status(500).json({ message: 'Error updating factura' });
  }
};

// DELETE /facturas/:id
const deleteFactura = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Factura.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Factura not found' });
    await syncMesaByFacturas(deleted.mesa);
    res.json({ message: 'Factura deleted' });
  } catch (error) {
    console.error('[facturas:delete] error', error);
    res.status(500).json({ message: 'Error deleting factura' });
  }
};

// POST /facturas/:id/pagos
const addPago = async (req, res) => {
  try {
    const { id } = req.params;
    const { metodo, monto, referencia } = req.body;
    const factura = await Factura.findById(id);
    if (!factura) return res.status(404).json({ message: 'Factura not found' });

    const prevEstado = factura.estadoPago;
    factura.pagos = factura.pagos || [];

    const totalActual = factura.pagos.reduce((sum, p) => sum + (p.monto || 0), 0);
    const montoFactura = Number(factura.montoTotal || 0);
    if (totalActual + Number(monto || 0) > montoFactura) {
      return res.status(400).json({ message: 'El pago supera el monto de la factura' });
    }

    factura.pagos.push({ metodo, monto, referencia });
    recalcEstadoPago(factura);
    await factura.save();
    await factura.populate('mesa cliente');
    await syncMesaByFacturas(factura.mesa);

    const total = Number(factura.montoTotal || 0);
    const subtotal = Number((total / 1.18).toFixed(2));
    const itbis = Number((total - subtotal).toFixed(2));
    let pdfBuffer;

    if (factura.estadoPago === 'PAGADA' && prevEstado !== 'PAGADA') {
      try {
        pdfBuffer = await buildFacturaPdf({
          factura,
          mesaNombre: factura.mesa?.nombre || '',
          subtotal,
          itbis,
          total,
        });
      } catch (pdfErr) {
        console.warn('[facturas:addPago] pdf not generated', pdfErr);
      }
    }

    if (factura.correoCliente) {
      try {
        await sendPaymentEmail(factura.correoCliente, {
          mesaNombre: factura.mesa?.nombre || '',
          monto: factura.montoTotal,
          pagos: factura.pagos,
          subtotal,
          itbis,
          pdfBuffer,
        });
      } catch (mailErr) {
        console.warn('[facturas:addPago] email not sent', mailErr);
      }
    }

    const payload = factura.toObject();
    if (payload.estadoPago === 'PAGADA') {
      payload.printableHtml = buildPrintableFactura(factura);
    }

    res.json(payload);
  } catch (error) {
    console.error('[facturas:addPago] error', error);
    res.status(500).json({ message: 'Error adding payment' });
  }
};

module.exports = {
  getFacturas,
  getFacturaPdf,
  createFactura,
  updateFactura,
  deleteFactura,
  addPago,
  syncMesaByFacturas,
};
