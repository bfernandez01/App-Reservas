const Factura = require('../models/factura.model');
const Mesa = require('../models/mesa.model');

const syncMesaByFacturas = async (mesaId) => {
  if (!mesaId) return;
  const pendientes = await Factura.countDocuments({ mesa: mesaId, estadoPago: 'PENDIENTE' });
  await Mesa.findByIdAndUpdate(mesaId, { estado: pendientes === 0 ? 'LIBRE' : 'OCUPADA' });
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

// POST /facturas
const createFactura = async (req, res) => {
  try {
    const { mesa, cliente, montoTotal, estadoPago } = req.body;
    const factura = await Factura.create({ mesa, cliente, montoTotal, estadoPago });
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
    res.json({ message: 'Factura deleted' });
  } catch (error) {
    console.error('[facturas:delete] error', error);
    res.status(500).json({ message: 'Error deleting factura' });
  }
};

module.exports = { getFacturas, createFactura, updateFactura, deleteFactura };
