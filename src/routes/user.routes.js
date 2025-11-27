// Comentarios en español, código en inglés 🙂
const { Router } = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserPermissions,
} = require('../controllers/user.controller');

const router = Router();

// Lista de usuarios
router.get('/', getUsers);

// Detalle de usuario
router.get('/:id', getUserById);

// Permisos del rol del usuario
router.get('/:id/permissions', getUserPermissions);

// Crear usuario
router.post('/', createUser);

// Actualizar usuario
router.put('/:id', updateUser);

// Eliminar usuario
router.delete('/:id', deleteUser);

module.exports = router;
