const mongoose = require('mongoose');

// Conexion a MongoDB (Firestore en modo Mongo)
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('Missing MONGODB_URI env var');
  }

  // Evita reconectar si ya esta lista
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', false);

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  });

  console.log('MongoDB connected');
  return mongoose.connection;
};

module.exports = { connectDB, mongoose };
