import dns from 'dns';
import mongoose from 'mongoose';

// Public DNS resolution to avoid slow SRV lookups on restrictive networks
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignored in restricted sandbox environments
}

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/sparkomind';

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    maxPoolSize: 20,
    minPoolSize: 5,
    autoIndex: true
  };

  try {
    const conn = await mongoose.connect(mongoUri, options);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB initial connection error: ${error.message}`);
    console.warn('Running server in resilient mode. Ensure MongoDB is reachable.');
  }

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connection active');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection lost');
  });

  const handleGracefulShutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Closing MongoDB connection...`);
    try {
      await mongoose.connection.close();
      console.log('MongoDB connection closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error closing MongoDB connection:', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
};

export default connectDB;
