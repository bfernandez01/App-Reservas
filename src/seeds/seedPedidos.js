require('dotenv').config();
const { connectDB } = require('../config/db');
const Pedido = require('../models/pedido.model');
const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');

const seed = async () => {
  await connectDB();

  const mesero = await User.findOne({ role: 'MESERO' }).lean();
  const mesa = await Mesa.findOne().lean();
  if (!mesero || !mesa) {
    throw new Error('Seed pedidos requiere un mesero y una mesa');
  }

  const data = [
    {
      mesa: mesa._id,
      mesero: mesero._id,
      fechaHoraPedido: new Date(),
      estadoComanda: 'EN_PREPARACION',
      notas: 'Sin sal en la ensalada',
    },
  ];

  await Pedido.deleteMany({});
  await Pedido.insertMany(data);
  console.log('Pedidos seeded');
};

seed()
  .catch((err) => {
    console.error('Seeder pedidos error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
