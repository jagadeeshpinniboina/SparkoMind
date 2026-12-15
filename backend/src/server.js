import dns from 'dns';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import gameRoutes from './routes/game.routes.js';
import challengeRoutes from './routes/challenge.routes.js';
import contactRoutes from './routes/contact.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware.js';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Restricted environment fallback
}

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 8000;
const SECONDARY_PORT = Number(PORT) === 8000 ? 5000 : 8000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// HTTP request logging in non-test mode
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// CORS configuration for local dev and production
const allowedOrigins = [
  CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000'
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Service health check
app.get(['/api/health', '/api/v1/health', '/health'], (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const statusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.status(200).json({
    status: 'online',
    platform: 'SparkoMind REST API',
    tagline: 'Spark Your Mind. Shape Your Future.',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: statusMap[dbStatus] || 'unknown',
      readyState: dbStatus
    },
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Mount application routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/v1/games', gameRoutes);
app.use('/api/v1/challenges', challengeRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/contact', contactRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const primaryServer = app.listen(PORT, () => {
    console.log(`SparkoMind server running on http://localhost:${PORT}`);
    console.log(`Allowed client origin: ${CLIENT_URL}`);
  });

  primaryServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[Server Error] Port ${PORT} is already in use (EADDRINUSE).`);
      console.error(`Another process is already listening on port ${PORT}.`);
      console.error(`To resolve this, terminate the conflicting process or run 'npm run dev' to automatically clean stale ports.\n`);
      process.exit(1);
    } else {
      console.error(`\n[Server Error] Failed to start server on port ${PORT}:`, err.message);
      process.exit(1);
    }
  });

  let secondaryServer = null;
  try {
    secondaryServer = app.listen(SECONDARY_PORT, () => {
      console.log(`Secondary API port running on http://localhost:${SECONDARY_PORT}`);
    });
    secondaryServer.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Secondary port ${SECONDARY_PORT} note: Port ${SECONDARY_PORT} is already in use (skipping secondary listener).`);
      } else {
        console.warn(`Secondary port ${SECONDARY_PORT} note:`, err.message);
      }
    });
  } catch (err) {
    console.warn(`Secondary port ${SECONDARY_PORT} skipped:`, err.message);
  }

  // Graceful shutdown handler
  const handleShutdown = (signal) => {
    console.log(`\nReceived ${signal}. Shutting down SparkoMind server gracefully...`);
    primaryServer.close(() => {
      if (secondaryServer) {
        secondaryServer.close(() => {
          mongoose.connection.close(false).then(() => process.exit(0)).catch(() => process.exit(0));
        });
      } else {
        mongoose.connection.close(false).then(() => process.exit(0)).catch(() => process.exit(0));
      }
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
}

export default app;
