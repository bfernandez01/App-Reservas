// Middleware para verificar que el usuario sea ADMIN o RECEPCION
const requireRecepcion = (req, res, next) => {
  if (!req.user) {
    console.warn('[requireRecepcion] no user in request');
    return res.status(401).json({ message: 'No autenticado' });
  }

  if (!req.user.role) {
    console.warn('[requireRecepcion] user has no role yet', { 
      userId: req.user.uid, 
      email: req.user.email 
    });
    return res.status(403).json({ 
      message: 'Usuario no tiene rol asignado. Por favor contacta al administrador.' 
    });
  }

  const allowedRoles = ['ADMIN', 'RECEPCION'];
  if (!allowedRoles.includes(req.user.role)) {
    console.warn('[requireRecepcion] access denied', { 
      userId: req.user.uid, 
      role: req.user.role 
    });
    return res.status(403).json({ 
      message: 'Acceso denegado. Se requiere rol de Recepción o Admin.' 
    });
  }

  next();
};

module.exports = { requireRecepcion };
