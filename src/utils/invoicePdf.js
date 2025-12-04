const PDFDocument = require('pdfkit');

// Genera un buffer PDF para la factura, una hoja por cada pago si hay multiples.
const buildFacturaPdf = ({ factura, mesaNombre = '', subtotal = 0, itbis = 0, total = 0 }) =>
  new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      const pagos = factura.pagos || [{}];

      pagos.forEach((pago, idx) => {
        if (idx > 0) doc.addPage();
        doc.fontSize(18).text('Factura de Pago', { align: 'left' });
        doc.moveDown(0.5);
        doc.fontSize(12).fillColor('#0f172a');
        doc.text(`Factura ID: ${factura._id || ''}`);
        doc.text(`Mesa: ${mesaNombre || factura.mesa?.nombre || ''}`);
        doc.text(`Fecha: ${new Date().toLocaleString()}`);
        doc.text(`Pago #${idx + 1} de ${pagos.length}`);
        doc.moveDown(1);

        doc.fontSize(14).text('Resumen de montos');
        doc.moveDown(0.3);
        doc.fontSize(12);
        doc.text(`Subtotal: $${Number(subtotal || 0).toFixed(2)}`);
        doc.text(`ITBIS (18%): $${Number(itbis || 0).toFixed(2)}`);
        doc.text(`Total: $${Number(total || factura.montoTotal || 0).toFixed(2)}`);
        doc.moveDown(1);

        doc.fontSize(14).text('Pago');
        doc.moveDown(0.3);
        doc.fontSize(12);
        doc.text(
          `${pago.metodo || 'N/A'} - $${Number(pago.monto || 0).toFixed(2)}${
            pago.referencia ? ` (${pago.referencia})` : ''
          }`
        );
        doc.moveDown(0.5);

        if (pagos.length > 1) {
          const totalPagado = pagos.reduce((sum, p) => sum + (p.monto || 0), 0);
          doc.text(`Total pagado a la fecha: $${Number(totalPagado || 0).toFixed(2)}`);
          const restante = Number((Number(total || factura.montoTotal || 0) - totalPagado).toFixed(2));
          doc.text(`Restante: $${Number(restante || 0).toFixed(2)}`);
        }
      });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });

module.exports = { buildFacturaPdf };
