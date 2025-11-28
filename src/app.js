require('dotenv').config();
const path = require('path');
const express = require('express');
const { connectDB } = require('./config/db');
const userRoutes = require('./routes/user.routes');
const mesaRoutes = require('./routes/mesa.routes');
const reservaRoutes = require('./routes/reserva.routes');
const pedidoRoutes = require('./routes/pedido.routes');
const facturaRoutes = require('./routes/factura.routes');
const adminRoutes = require('./routes/admin.routes');
const authRoutes = require('./routes/auth.routes');
const recepcionRoutes = require('./routes/recepcion.routes');
const { allowedRoles } = require('./controllers/user.controller');
const session = require('express-session');

const firebaseClientConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
};

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'changeme',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, sameSite: 'lax' },
  })
);
// Log sencillo de cada request
app.use((req, _res, next) => {
  console.log(`[req] ${req.method} ${req.originalUrl}`);
  next();
});

// EJS setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Home -> registro
app.get('/', (_req, res) => res.redirect('/register'));

// Pantalla de registro sencilla
app.get('/register', (_req, res) => {
  res.render('register', { roles: allowedRoles, firebaseConfig: firebaseClientConfig });
});

// Pantalla de login con Firebase Auth
app.get('/login', (_req, res) => {
  res.render('login', { firebaseConfig: firebaseClientConfig });
});

// Pantalla de recepción
app.get('/recepcion', (_req, res) => {
  res.render('recepcion', { firebaseConfig: firebaseClientConfig });
});

app.use('/auth', authRoutes);
// API de usuarios
app.use('/users', userRoutes);
app.use('/mesas', mesaRoutes);
app.use('/reservas', reservaRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/facturas', facturaRoutes);
app.use('/admin', adminRoutes);
app.use('/recepcion', recepcionRoutes);

// Arrancar servidor y DB
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB connection error', err);
    process.exit(1);
  });

module.exports = app;
