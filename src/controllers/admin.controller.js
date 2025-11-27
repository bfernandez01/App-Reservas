const User = require('../models/user.model');
const Mesa = require('../models/mesa.model');
const Reserva = require('../models/reserva.model');
const Pedido = require('../models/pedido.model');
const Factura = require('../models/factura.model');

// Dashboard data for admin
const getAdminDashboard = async (req, res) => {
  try {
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

    res.render('admin', {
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
    });
  } catch (error) {
    console.error('[admin:dashboard] error', error);
    res.status(500).send('Error loading admin dashboard');
  }
};

module.exports = { getAdminDashboard };
