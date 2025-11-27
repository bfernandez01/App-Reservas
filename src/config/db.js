const mongoose = require('mongoose');
require('dotenv').config();

const { MONGODB_URI } = process.env;

// Conexión a MongoDB (Firestore in Mongo compat layer)
const connectDB = async () => {
  if (!MONGODB_URI) {
    throw new Error('Missing MONGODB_URI env var');
  }

  // Evita reconectar si ya está lista
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', false);

  await mongoose.connect(MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  });

  // Puedes loguear en tu server principal para no contaminar tests
  console.log('MongoDB connected');
  return mongoose.connection;
};

module.exports = { connectDB, mongoose };
