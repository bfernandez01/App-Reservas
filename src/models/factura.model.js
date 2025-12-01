const mongoose = require('mongoose');

const facturaSchema = new mongoose.Schema(
  {
    mesa: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    correoCliente: { type: String, trim: true, lowercase: true },
    montoTotal: { type: Number, required: true, min: 0 },
    estadoPago: {
      type: String,
      enum: ['PENDIENTE', 'PAGADA'],
      default: 'PENDIENTE',
    },
    pagos: [
      {
        metodo: { type: String, trim: true }, // efectivo, tarjeta, mixto, etc.
        monto: { type: Number, min: 0 },
        referencia: { type: String, trim: true },
        fecha: { type: Date, default: Date.now },
      },
    ],
    nota: { type: String, trim: true }, // para facturas parciales/por grupo
  },
  { timestamps: true }
);

module.exports = mongoose.model('Factura', facturaSchema);
