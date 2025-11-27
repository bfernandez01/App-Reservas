const { Router } = require('express');
const { auth } = require('../config/firebaseAdmin');
const User = require('../models/user.model');

const router = Router();

// Crea sesión basada en idToken de Firebase
router.post('/session', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: 'Missing idToken' });

    const decoded = await auth.verifyIdToken(idToken);
    const user = await User.findOne({ email: decoded.email }).lean();
    if (!user) return res.status(404).json({ message: 'User profile not found' });

    req.session.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: user.role,
      name: user.name,
      id: user._id.toString(),
    };

    return res.json({ ok: true, role: user.role });
  } catch (error) {
    console.error('[auth:session] error', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

module.exports = router;
