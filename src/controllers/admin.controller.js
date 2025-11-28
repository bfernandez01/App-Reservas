const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');
const Reserva = require('../models/reserva.model');
const Pedido = require('../models/pedido.model');
const Factura = require('../models/factura.model');

const fetchDashboardData = async () => {
  const [
    userCounts,
    mesaEstado,
    reservaEstado,
    pedidoEstado,
    facturaEstado,
    latestUsers,
    latestReservas,
    latestPedidos,
    latestFacturas,
  ] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', total: { $sum: 1 } } }]),
    Mesa.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]),
    Reserva.aggregate([{ $group: { _id: '$estado', total: { $sum: 1 } } }]),
    Pedido.aggregate([{ $group: { _id: '$estadoComanda', total: { $sum: 1 } } }]),
    Factura.aggregate([{ $group: { _id: '$estadoPago', total: { $sum: 1 } } }]),
    User.find().sort({ createdAt: -1 }).limit(5).lean(),
    Reserva.find().populate('cliente mesa').sort({ createdAt: -1 }).limit(5).lean(),
    Pedido.find().populate('mesa mesero').sort({ createdAt: -1 }).limit(5).lean(),
    Factura.find().populate('mesa cliente').sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const normalizeCounts = (arr) =>
    arr.reduce((acc, item) => {
      acc[item._id] = item.total;
      return acc;
    }, {});

  return {
    metrics: {
      users: normalizeCounts(userCounts),
      mesas: normalizeCounts(mesaEstado),
      reservas: normalizeCounts(reservaEstado),
      pedidos: normalizeCounts(pedidoEstado),
      facturas: normalizeCounts(facturaEstado),
    },
    latest: {
      users: latestUsers,
      reservas: latestReservas,
      pedidos: latestPedidos,
      facturas: latestFacturas,
    },
  };
};

// Dashboard data for admin (SSR)
const getAdminDashboard = async (_req, res) => {
  try {
    const data = await fetchDashboardData();
    res.render('admin', data);
  } catch (error) {
    console.error('[admin:dashboard] error', error);
    res.status(500).send('Error loading admin dashboard');
  }
};

// JSON para re-render dinámico
const getAdminDashboardJson = async (_req, res) => {
  try {
    const data = await fetchDashboardData();
    res.json(data);
  } catch (error) {
    console.error('[admin:dashboard-json] error', error);
    res.status(500).json({ message: 'Error loading dashboard' });
  }
};

module.exports = { getAdminDashboard, getAdminDashboardJson };
