// Comentarios en español, código en inglés
require('dotenv').config();
const { connectDB } = require('../config/db');
const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');
const Reserva = require('../models/reserva.model');
const Pedido = require('../models/pedido.model');
const Factura = require('../models/factura.model');

const run = async () => {
  await connectDB();

  console.log('[seedAll] wiping collections');
  await Promise.all([
    Factura.deleteMany({}),
    Pedido.deleteMany({}),
    Reserva.deleteMany({}),
    Mesa.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('[seedAll] seeding users');
  const users = await User.insertMany([
    { name: 'Admin', email: 'admin@example.com', role: 'ADMIN' },
    { name: 'Recepcion', email: 'recepcion@example.com', role: 'RECEPCION' },
    { name: 'Mesero Demo', email: 'mesero@example.com', role: 'MESERO' },
    { name: 'Cocinero Demo', email: 'cocinero@example.com', role: 'COCINERO' },
    { name: 'Cajero Demo', email: 'cajero@example.com', role: 'CAJERO' },
    { name: 'Cliente Demo', email: 'cliente@example.com', role: 'USER' },
  ]);

  const mesero = users.find((u) => u.role === 'MESERO');
  const cliente = users.find((u) => u.role === 'USER');

  console.log('[seedAll] seeding mesas');
  const mesas = await Mesa.insertMany([
    { nombre: 'M1', capacidad: 2, estado: 'LIBRE', ubicacion: 'Ventana' },
    { nombre: 'M2', capacidad: 4, estado: 'RESERVADA', ubicacion: 'Centro' },
    { nombre: 'M3', capacidad: 6, estado: 'OCUPADA', ubicacion: 'Terraza' },
  ]);

  const mesaLibre = mesas[0];

  console.log('[seedAll] seeding reservas');
  const now = new Date();
  await Reserva.insertMany([
    {
      cliente: cliente._id,
      mesa: mesaLibre._id,
      fechaHoraReserva: new Date(now.getTime() + 60 * 60 * 1000),
      duracionMinutos: 90,
      estado: 'PENDIENTE',
      correoConfirmacionEnviado: false,
    },
  ]);

  console.log('[seedAll] seeding pedidos');
  await Pedido.insertMany([
    {
      mesa: mesaLibre._id,
      mesero: mesero._id,
      fechaHoraPedido: new Date(),
      estadoComanda: 'EN_PREPARACION',
      notas: 'Sin sal',
    },
  ]);

  console.log('[seedAll] seeding facturas');
  await Factura.insertMany([
    {
      mesa: mesaLibre._id,
      cliente: cliente._id,
      montoTotal: 120.5,
      estadoPago: 'PENDIENTE',
    },
  ]);

  console.log('[seedAll] done');
};

run()
  .catch((err) => {
    console.error('Seeder all error', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
