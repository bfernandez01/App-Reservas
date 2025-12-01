const { auth } = require('../config/firebaseAdmin');
const User = require('../models/user.model');

// Permite token en Authorization: Bearer <idToken> o query ?token=
const extractToken = (req) => {
  const authHeader = req.headers.authorization || '';
  const [, bearerToken] = authHeader.split(' ');
  return bearerToken || req.query.token || null;
};

const requireAdmin = async (req, res, next) => {
  try {
    // Sesión primero
    if (req.session?.user && req.session.user.role === 'ADMIN') {
      req.appUser = req.session.user;
      return next();
    }

    const token = extractToken(req);
    if (!token) {
      return res.status(401).render('unauthorized');
    }

    const decoded = await auth.verifyIdToken(token);
    const user = await User.findOne({ email: decoded.email }).lean();

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).render('unauthorized');
    }

    req.firebaseUser = decoded;
    req.appUser = user;
    return next();
  } catch (error) {
    console.error('[requireAdmin] error', error);
    return res.status(401).render('unauthorized');
  }
};

module.exports = { requireAdmin };
