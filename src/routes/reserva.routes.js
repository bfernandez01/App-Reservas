const { Router } = require('express');
const { getReservas, createReserva, updateReserva, deleteReserva, confirmReservaPublic } = require('../controllers/reserva.controller');

const router = Router();

// Enlace público de confirmación (antes de rutas con :id)
router.get('/confirm/:id', confirmReservaPublic);

router.get('/', getReservas);
router.post('/', createReserva);
router.put('/:id', updateReserva);
router.delete('/:id', deleteReserva);

module.exports = router;
