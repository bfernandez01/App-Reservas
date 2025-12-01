const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // Nombre del usuario
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // Email único
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Rol del usuario (ej: ADMIN, MESERO, CAJERO, etc.)
    role: {
      type: String,
      enum: ['ADMIN', 'RECEPCION', 'MESERO', 'CAJERO', 'COCINERO', 'USER'],
      default: 'USER',
    },
    // Si el usuario está activo o no
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
