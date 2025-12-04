const { Router } = require('express');
const { requireMeseroOrAdmin } = require('../middlewares/requireMeseroOrAdmin');
const { getPedidosMesero, createPedidoMesero, updateEstadoPedidoMesero } = require('../controllers/mesero.controller');
const mesaCtrl = require('../controllers/mesa.controller');
const facturaCtrl = require('../controllers/factura.controller');

const router = Router();

// Vista mesero
router.get('/', requireMeseroOrAdmin, (_req, res) => res.render('mesero_panel'));

// Mesas (para seleccionar)
router.get('/api/mesas', requireMeseroOrAdmin, mesaCtrl.getMesas);

// Pedidos propios
router.get('/api/pedidos', requireMeseroOrAdmin, getPedidosMesero);
router.post('/api/pedidos', requireMeseroOrAdmin, createPedidoMesero);
router.put('/api/pedidos/:id', requireMeseroOrAdmin, updateEstadoPedidoMesero);

// Facturas: el mesero solicita la cuenta
router.post('/api/facturas', requireMeseroOrAdmin, facturaCtrl.createFactura);

module.exports = router;
