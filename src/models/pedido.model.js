const mongoose = require('mongoose');

const pedidoSchema = new mongoose.Schema(
  {
    mesa: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true },
    mesero: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fechaHoraPedido: { type: Date, default: Date.now },
    estadoComanda: {
      type: String,
      enum: ['EN_PREPARACION', 'LISTA', 'ENTREGADA'],
      default: 'EN_PREPARACION',
    },
    notas: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pedido', pedidoSchema);
