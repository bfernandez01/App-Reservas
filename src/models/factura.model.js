const mongoose = require('mongoose');

const facturaSchema = new mongoose.Schema(
  {
    mesa: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    montoTotal: { type: Number, required: true, min: 0 },
    estadoPago: {
      type: String,
      enum: ['PENDIENTE', 'PAGADA'],
      default: 'PENDIENTE',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Factura', facturaSchema);
