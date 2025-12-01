// Comentarios en espanol, codigo en ingles
const User = require('../models/user.model');

// Mapa de roles y sus permisos (puede usarse en middlewares/vistas)
const ROLE_PERMISSIONS = {
  ADMIN: {
    canModifyContent: true,
    modules: ['Administracion', 'Reportes'],
  },
  RECEPCION: {
    canModifyContent: false,
    modules: ['Reservas', 'Mesas'],
  },
  MESERO: {
    canModifyContent: false,
    modules: ['Pedidos', 'Mesas (Ocupacion)'],
  },
  CAJERO: {
    canModifyContent: false,
    modules: ['Facturacion', 'Pagos'],
  },
  COCINERO: {
    canModifyContent: false,
    modules: ['Pedidos (cocina)', 'Comandas'],
  },
  USER: {
    canModifyContent: false,
    modules: [],
  },
};

const allowedRoles = Object.keys(ROLE_PERMISSIONS);

// GET /users
// Obtener todos los usuarios
const getUsers = async (req, res) => {
  try {
    const users = await User.find().lean();
    res.json(users);
  } catch (error) {
    console.error('Error getting users', error);
    res.status(500).json({ message: 'Error getting users' });
  }
};

// GET /users/:id
// Obtener un usuario por su ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error getting user by id', error);
    res.status(500).json({ message: 'Error getting user' });
  }
};

// POST /users
// Crear un nuevo usuario
const createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const firebaseUid = req.firebaseUser?.uid;

    console.log('[users:create] incoming', {
      name,
      email,
      role,
      firebaseUid: firebaseUid || null,
    });

    // Validacion basica
    if (!name || !email) {
      console.warn('[users:create] missing fields', { name: !!name, email: !!email });
      return res.status(400).json({
        message: 'Name and email are required',
      });
    }

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      console.warn('[users:create] email already in use', { email });
      return res.status(400).json({
        message: 'Email already in use',
      });
    }

    const user = await User.create({
      name,
      email,
      role: role || 'USER',
    });

    console.log('[users:create] created', { id: user._id.toString(), role: user.role, email: user.email });
    res.status(201).json(user);
  } catch (error) {
    console.error('[users:create] error', error);
    res.status(500).json({ message: 'Error creating user' });
  }
};

// PUT /users/:id
// Actualizar un usuario
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isActive } = req.body;

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.json(user);
  } catch (error) {
    console.error('Error updating user', error);
    res.status(500).json({ message: 'Error updating user' });
  }
};

// DELETE /users/:id
// Eliminar un usuario (borrado fisico)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
};

// GET /users/:id/permissions
// Opcional: devolver permisos del rol
const getUserPermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const permissions = ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.USER;
    res.json({ role: user.role, ...permissions });
  } catch (error) {
    console.error('Error getting user permissions', error);
    res.status(500).json({ message: 'Error getting permissions' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserPermissions,
  allowedRoles,
  ROLE_PERMISSIONS,
};
