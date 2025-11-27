const { Router } = require('express');
const { getReservas, createReserva, updateReserva, deleteReserva } = require('../controllers/reserva.controller');

const router = Router();

router.get('/', getReservas);
router.post('/', createReserva);
router.put('/:id', updateReserva);
router.delete('/:id', deleteReserva);

module.exports = router;
