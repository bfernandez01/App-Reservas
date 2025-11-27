const { Router } = require('express');
const { getFacturas, createFactura, updateFactura, deleteFactura } = require('../controllers/factura.controller');

const router = Router();

router.get('/', getFacturas);
router.post('/', createFactura);
router.put('/:id', updateFactura);
router.delete('/:id', deleteFactura);

module.exports = router;
