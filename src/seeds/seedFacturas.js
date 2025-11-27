require('dotenv').config();
const { connectDB } = require('../config/db');
const Factura = require('../models/factura.model');
const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');

const seed = async () => {
  await connectDB();

  const cliente = await User.findOne().lean();
  const mesa = await Mesa.findOne().lean();
  if (!mesa) {
    throw new Error('Seed facturas requiere una mesa');
  }

  const data = [
    {
      mesa: mesa._id,
      cliente: cliente?._id,
      montoTotal: 120.5,
      estadoPago: 'PENDIENTE',
    },
  ];

  await Factura.deleteMany({});
  await Factura.insertMany(data);
  console.log('Facturas seeded');
};

seed()
  .catch((err) => {
    console.error('Seeder facturas error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
