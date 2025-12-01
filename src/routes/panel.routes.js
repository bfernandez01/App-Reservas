const { Router } = require('express');
const { getAdminDashboard, getAdminDashboardJson } = require('../controllers/admin.controller');
const { requireReceptionOrAdmin } = require('../middlewares/requireReceptionOrAdmin');
const userCtrl = require('../controllers/user.controller');
const mesaCtrl = require('../controllers/mesa.controller');
const reservaCtrl = require('../controllers/reserva.controller');
const pedidoCtrl = require('../controllers/pedido.controller');
const facturaCtrl = require('../controllers/factura.controller');
const Mesa = require('../models/mesa.model');

const router = Router();

// Dashboard genérico (admin/recepción)
router.get('/', requireReceptionOrAdmin, (_req, res) => res.render('panel_recepcion'));
router.get('/dashboard', requireReceptionOrAdmin, getAdminDashboard);
router.get('/api/dashboard', requireReceptionOrAdmin, getAdminDashboardJson);

// Pantalla de reservas reutilizable (misma vista que admin)
router.get('/reservas', requireReceptionOrAdmin, (_req, res) => res.render('admin_reservas'));

// APIs protegidas (admin/recepción)
router.get('/api/mesas', requireReceptionOrAdmin, mesaCtrl.getMesas);
router.get('/api/mesas/available', requireReceptionOrAdmin, async (_req, res) => {
  try {
    const libres = await Mesa.find({ estado: 'LIBRE' }).lean();
    res.json(libres);
  } catch (error) {
    console.error('[panel:mesas-available] error', error);
    res.status(500).json({ message: 'Error getting available mesas' });
  }
});
router.post('/api/mesas', requireReceptionOrAdmin, mesaCtrl.createMesa);
router.put('/api/mesas/:id', requireReceptionOrAdmin, mesaCtrl.updateMesa);
router.delete('/api/mesas/:id', requireReceptionOrAdmin, mesaCtrl.deleteMesa);

router.get('/api/reservas', requireReceptionOrAdmin, reservaCtrl.getReservas);
router.post('/api/reservas', requireReceptionOrAdmin, reservaCtrl.createReserva);
router.put('/api/reservas/:id', requireReceptionOrAdmin, reservaCtrl.updateReserva);
router.delete('/api/reservas/:id', requireReceptionOrAdmin, reservaCtrl.deleteReserva);

router.get('/api/users', requireReceptionOrAdmin, userCtrl.getUsers);
router.post('/api/users', requireReceptionOrAdmin, userCtrl.createUser);
router.put('/api/users/:id', requireReceptionOrAdmin, userCtrl.updateUser);
router.delete('/api/users/:id', requireReceptionOrAdmin, userCtrl.deleteUser);

router.get('/api/pedidos', requireReceptionOrAdmin, pedidoCtrl.getPedidos);
router.post('/api/pedidos', requireReceptionOrAdmin, pedidoCtrl.createPedido);
router.put('/api/pedidos/:id', requireReceptionOrAdmin, pedidoCtrl.updatePedido);
router.delete('/api/pedidos/:id', requireReceptionOrAdmin, pedidoCtrl.deletePedido);

router.get('/api/facturas', requireReceptionOrAdmin, facturaCtrl.getFacturas);
router.post('/api/facturas', requireReceptionOrAdmin, facturaCtrl.createFactura);
router.put('/api/facturas/:id', requireReceptionOrAdmin, facturaCtrl.updateFactura);
router.delete('/api/facturas/:id', requireReceptionOrAdmin, facturaCtrl.deleteFactura);

module.exports = router;
