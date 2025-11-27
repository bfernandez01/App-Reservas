require('dotenv').config();
const { connectDB } = require('../config/db');
const Reserva = require('../models/reserva.model');
const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');

const seed = async () => {
  await connectDB();

  const cliente = await User.findOne().lean();
  const mesa = await Mesa.findOne().lean();
  if (!cliente || !mesa) {
    throw new Error('Seed reservas requiere al menos un usuario y una mesa');
  }

  const now = new Date();
  const data = [
    {
      cliente: cliente._id,
      mesa: mesa._id,
      fechaHoraReserva: new Date(now.getTime() + 60 * 60 * 1000),
      duracionMinutos: 90,
      estado: 'PENDIENTE',
      correoConfirmacionEnviado: false,
    },
  ];

  await Reserva.deleteMany({});
  await Reserva.insertMany(data);
  console.log('Reservas seeded');
};

seed()
  .catch((err) => {
    console.error('Seeder reservas error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
