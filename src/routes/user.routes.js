// Comentarios en espanol, codigo en ingles
const { Router } = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserPermissions,
} = require('../controllers/user.controller');
const { verifyFirebaseToken } = require('../middlewares/firebaseAuth');

const router = Router();

// Lista de usuarios
router.get('/', getUsers);

// Detalle de usuario
router.get('/:id', getUserById);

// Permisos del rol del usuario
router.get('/:id/permissions', getUserPermissions);

// Crear usuario
router.post('/', verifyFirebaseToken, createUser);

// Actualizar usuario
router.put('/:id', updateUser);

// Eliminar usuario
router.delete('/:id', deleteUser);

module.exports = router;
