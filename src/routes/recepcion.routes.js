const express = require('express');
const router = express.Router();
const { verifyFirebaseToken } = require('../middlewares/firebaseAuth');
const { requireRecepcion } = require('../middlewares/requireRecepcion');
const {
  // Reservas
  getReservasRecepcion,
  createReservaRecepcion,
  confirmarReserva,
  cancelarReserva,
  // Mesas
  getMesasRecepcion,
  cambiarEstadoMesa,
  asignarMesa,
  liberarMesa,
  // Waitlist
  getWaitlist,
  addToWaitlist,
  llamarCliente,
  atenderCliente,
  cancelarWaitlist,
  // Dashboard
  getDashboard,
} = require('../controllers/recepcion.controller');

// Aplicar autenticación y verificación de rol a todas las rutas
router.use(verifyFirebaseToken);
router.use(requireRecepcion);

// ============================================
// RUTAS DE DASHBOARD
// ============================================
router.get('/dashboard', getDashboard);

// ============================================
// RUTAS DE RESERVAS
// ============================================
router.get('/reservas', getReservasRecepcion);
router.post('/reservas', createReservaRecepcion);
router.put('/reservas/:id/confirmar', confirmarReserva);
router.put('/reservas/:id/cancelar', cancelarReserva);

// ============================================
// RUTAS DE MESAS
// ============================================
router.get('/mesas', getMesasRecepcion);
router.put('/mesas/:id/estado', cambiarEstadoMesa);
router.post('/mesas/:id/asignar', asignarMesa);
router.post('/mesas/:id/liberar', liberarMesa);

// ============================================
// RUTAS DE LISTA DE ESPERA
// ============================================
router.get('/waitlist', getWaitlist);
router.post('/waitlist', addToWaitlist);
router.put('/waitlist/:id/llamar', llamarCliente);
router.put('/waitlist/:id/atender', atenderCliente);
router.put('/waitlist/:id/cancelar', cancelarWaitlist);

module.exports = router;
