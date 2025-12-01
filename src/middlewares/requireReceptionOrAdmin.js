const { auth } = require('../config/firebaseAdmin');
const User = require('../models/user.model');

const allowedRoles = ['ADMIN', 'RECEPCION'];

// Permite ADMIN o RECEPCION por sesión o token
const requireReceptionOrAdmin = async (req, res, next) => {
  try {
    if (req.session?.user && allowedRoles.includes(req.session.user.role)) {
      req.appUser = req.session.user;
      return next();
    }

    const authHeader = req.headers.authorization || '';
    const [, bearerToken] = authHeader.split(' ');
    const token = bearerToken || req.query.token || null;

    if (!token) {
      return res.status(401).render('unauthorized');
    }

    const decoded = await auth.verifyIdToken(token);
    const user = await User.findOne({ email: decoded.email }).lean();

    if (!user || !allowedRoles.includes(user.role)) {
      return res.status(403).render('unauthorized');
    }

    req.firebaseUser = decoded;
    req.appUser = user;
    return next();
  } catch (error) {
    console.error('[requireReceptionOrAdmin] error', error);
    return res.status(401).render('unauthorized');
  }
};

module.exports = { requireReceptionOrAdmin };
