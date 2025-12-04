const { Router } = require('express');
const { requireCajeroOrAdmin } = require('../middlewares/requireCajeroOrAdmin');
const facturaCtrl = require('../controllers/factura.controller');
const mesaCtrl = require('../controllers/mesa.controller');

const router = Router();

// Vista cajero
router.get('/', requireCajeroOrAdmin, (_req, res) => res.render('cajero_panel'));

// Mesas (referencia)
router.get('/api/mesas', requireCajeroOrAdmin, mesaCtrl.getMesas);

// Facturas (lectura/impresion y registro de pago)
router.get('/api/facturas', requireCajeroOrAdmin, facturaCtrl.getFacturas);
router.get('/api/facturas/:id/pdf', requireCajeroOrAdmin, facturaCtrl.getFacturaPdf);
router.post('/api/facturas/:id/pagos', requireCajeroOrAdmin, facturaCtrl.addPago);

module.exports = router;
