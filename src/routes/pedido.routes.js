const { Router } = require('express');
const { getPedidos, createPedido, updatePedido, deletePedido } = require('../controllers/pedido.controller');

const router = Router();

router.get('/', getPedidos);
router.post('/', createPedido);
router.put('/:id', updatePedido);
router.delete('/:id', deletePedido);

module.exports = router;
