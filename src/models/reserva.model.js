const mongoose = require('mongoose');

const reservaSchema = new mongoose.Schema(
  {
    // Puede ser referencia a User o solo nombre de cliente invitado
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clienteNombre: { type: String, trim: true },
    correoCliente: { type: String, trim: true, lowercase: true },
    telefonoCliente: { type: String, trim: true },
    numeroPersonas: { type: Number, min: 1 },
    notas: { type: String, trim: true },
    mesa: { type: mongoose.Schema.Types.ObjectId, ref: 'Mesa' },
    fechaHoraReserva: { type: Date },
    duracionMinutos: { type: Number, min: 1 },
    estado: {
      type: String,
      enum: ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'EN_ESPERA', 'SENTADO', 'COMPLETADA'],
      default: 'PENDIENTE',
    },
    correoConfirmacionEnviado: { type: Boolean, default: false },
    horaLlegada: { type: Date },
    horaSentado: { type: Date },
    clienteLlego: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reserva', reservaSchema);
