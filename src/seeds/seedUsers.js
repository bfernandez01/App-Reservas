// Comentarios en español, código en inglés
require('dotenv').config();
const { connectDB } = require('../config/db');
const User = require('../models/user.model');

const seed = async () => {
  await connectDB();

  const seedUsers = [
    {
      name: 'Admin Principal',
      email: 'admin@example.com',
      role: 'ADMIN',
      isActive: true,
    },
    {
      name: 'Recepcionista Demo',
      email: 'recepcion@example.com',
      role: 'RECEPCION',
      isActive: true,
    },
    {
      name: 'Mesero Demo',
      email: 'mesero@example.com',
      role: 'MESERO',
      isActive: true,
    },
    {
      name: 'Cajero Demo',
      email: 'cajero@example.com',
      role: 'CAJERO',
      isActive: true,
    },
    {
      name: 'Usuario Demo',
      email: 'usuario@example.com',
      role: 'USER',
      isActive: true,
    },
  ];

  // insertMany con ordered:false ignora duplicados (emails únicos) y sigue con el resto
  await User.insertMany(seedUsers, { ordered: false });
  console.log('Users seeded');
};

seed()
  .catch((err) => {
    console.error('Seeder error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
