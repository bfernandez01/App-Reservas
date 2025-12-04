const { Router } = require('express');
const { getAdminDashboard, getAdminDashboardJson } = require('../controllers/admin.controller');
const { requireAdmin } = require('../middlewares/requireAdmin');
const { requireReceptionOrAdmin } = require('../middlewares/requireReceptionOrAdmin');
const userCtrl = require('../controllers/user.controller');
const mesaCtrl = require('../controllers/mesa.controller');
const reservaCtrl = require('../controllers/reserva.controller');
const pedidoCtrl = require('../controllers/pedido.controller');
const facturaCtrl = require('../controllers/factura.controller');
const Mesa = require('../models/mesa.model');

const router = Router();

// Dashboard
router.get('/', requireAdmin, getAdminDashboard);
router.get('/api/dashboard', requireAdmin, getAdminDashboardJson);

// Render pages
router.get('/users', requireAdmin, (_req, res) => res.render('admin_users'));
router.get('/mesas', requireAdmin, (_req, res) => res.render('admin_mesas'));
router.get('/reservas', requireReceptionOrAdmin, (_req, res) => res.render('admin_reservas'));
router.get('/pedidos', requireAdmin, (_req, res) => res.render('admin_pedidos'));
router.get('/facturas', requireAdmin, (_req, res) => res.render('admin_facturas'));

// Proxies CRUD (protegidos por admin)
router.get('/api/users', requireAdmin, userCtrl.getUsers);
router.post('/api/users', requireAdmin, userCtrl.createUser);
router.put('/api/users/:id', requireAdmin, userCtrl.updateUser);
router.delete('/api/users/:id', requireAdmin, userCtrl.deleteUser);

router.get('/api/mesas', requireAdmin, mesaCtrl.getMesas);
router.get('/api/mesas/available', requireReceptionOrAdmin, async (_req, res) => {
  try {
    const libres = await Mesa.find({ estado: 'LIBRE' }).lean();
    res.json(libres);
  } catch (error) {
    console.error('[admin:mesas-available] error', error);
    res.status(500).json({ message: 'Error getting available mesas' });
  }
});
router.post('/api/mesas', requireAdmin, mesaCtrl.createMesa);
router.put('/api/mesas/:id', requireAdmin, mesaCtrl.updateMesa);
router.delete('/api/mesas/:id', requireAdmin, mesaCtrl.deleteMesa);

router.get('/api/reservas', requireReceptionOrAdmin, reservaCtrl.getReservas);
router.post('/api/reservas', requireReceptionOrAdmin, reservaCtrl.createReserva);
router.put('/api/reservas/:id', requireReceptionOrAdmin, reservaCtrl.updateReserva);
router.delete('/api/reservas/:id', requireReceptionOrAdmin, reservaCtrl.deleteReserva);

router.get('/api/pedidos', requireAdmin, pedidoCtrl.getPedidos);
router.post('/api/pedidos', requireAdmin, pedidoCtrl.createPedido);
router.put('/api/pedidos/:id', requireAdmin, pedidoCtrl.updatePedido);
router.delete('/api/pedidos/:id', requireAdmin, pedidoCtrl.deletePedido);

router.get('/api/facturas', requireAdmin, facturaCtrl.getFacturas);
router.post('/api/facturas', requireAdmin, facturaCtrl.createFactura);
router.put('/api/facturas/:id', requireAdmin, facturaCtrl.updateFactura);
router.delete('/api/facturas/:id', requireAdmin, facturaCtrl.deleteFactura);
router.post('/api/facturas/:id/pagos', requireAdmin, facturaCtrl.addPago);

module.exports = router;
