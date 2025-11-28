const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema(
  {
    // Puede ser referencia a User o solo nombre de cliente invitado
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clienteNombre: { type: String, trim: true },
    correoCliente: { type: String, trim: true, lowercase: true },
    mesa: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa', required: true },
    fechaHoraReserva: { type: Date, required: true },
    duracionMinutos: { type: Number, required: true, min: 1 },
    estado: {
      type: String,
      enum: ['PENDIENTE', 'CONFIRMADA', 'CANCELADA'],
      default: 'PENDIENTE',
    },
    correoConfirmacionEnviado: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reserva', reservaSchema);
