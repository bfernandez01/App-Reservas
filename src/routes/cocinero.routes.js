const { Router } = require('express');
const { requireCocineroOrAdmin } = require('../middlewares/requireCocineroOrAdmin');
const { getPedidosCocina, updatePedidoCocina, getPedidoDetalle } = require('../controllers/cocinero.controller');
const mesaCtrl = require('../controllers/mesa.controller');

const router = Router();

// Vista cocinero
router.get('/', requireCocineroOrAdmin, (_req, res) => res.render('cocinero_panel'));

// Mesas (para referencia)
router.get('/api/mesas', requireCocineroOrAdmin, mesaCtrl.getMesas);

// Pedidos cocina
router.get('/api/pedidos', requireCocineroOrAdmin, getPedidosCocina);
router.get('/api/pedidos/:id', requireCocineroOrAdmin, getPedidoDetalle);
router.put('/api/pedidos/:id', requireCocineroOrAdmin, updatePedidoCocina);

module.exports = router;
