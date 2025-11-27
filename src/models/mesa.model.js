const mongoose = require('mongoose');

const mesaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true }, // identificador legible de mesa
    capacidad: { type: Number, required: true, min: 1 },
    estado: {
      type: String,
      enum: ['LIBRE', 'RESERVADA', 'OCUPADA'],
      default: 'LIBRE',
    },
    ubicacion: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mesa', mesaSchema);
