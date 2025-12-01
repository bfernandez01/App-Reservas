const { auth } = require('../config/firebaseAdmin');
const User = require('../models/user.model');

const allowedRoles = ['ADMIN', 'MESERO'];

// Permite ADMIN o MESERO por sesión o token
const requireMeseroOrAdmin = async (req, res, next) => {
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
    console.error('[requireMeseroOrAdmin] error', error);
    return res.status(401).render('unauthorized');
  }
};

module.exports = { requireMeseroOrAdmin };
