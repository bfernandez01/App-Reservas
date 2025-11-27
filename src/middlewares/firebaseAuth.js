// Comentarios en español, código en inglés
const { auth } = require('../config/firebaseAdmin');

// Middleware: verifica el token de Firebase enviado en Authorization: Bearer <idToken>
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [, token] = authHeader.split(' ');

    if (!token) {
      return res.status(401).json({ message: 'Missing token' });
    }

    const decoded = await auth.verifyIdToken(token);
    req.firebaseUser = decoded;
    return next();
  } catch (error) {
    console.error('Firebase token verification failed', error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { verifyFirebaseToken };
