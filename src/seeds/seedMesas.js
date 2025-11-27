require('dotenv').config();
const { connectDB } = require('../config/db');
const Mesa = require('../models/mesa.model');

const seed = async () => {
  await connectDB();

  const data = [
    { nombre: 'M1', capacidad: 2, estado: 'LIBRE', ubicacion: 'Ventana' },
    { nombre: 'M2', capacidad: 4, estado: 'LIBRE', ubicacion: 'Centro' },
    { nombre: 'M3', capacidad: 6, estado: 'RESERVADA', ubicacion: 'Terraza' },
  ];

  await Mesa.deleteMany({});
  await Mesa.insertMany(data);
  console.log('Mesas seeded');
};

seed()
  .catch((err) => {
    console.error('Seeder mesas error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
