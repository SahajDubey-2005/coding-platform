import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import config from './config/config.js';
import apiRoutes from './routes/api.js';
import { errorHandler, notFoundHandler, requestLogger } from './middlewares/errorHandler.js';
import { generalLimiter } from './middlewares/rateLimit.js';
import setupSocketHandlers from './sockets/battleSocket.js';
import setupContestSocket from './sockets/contestSocket.js';

dotenv.config();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Socket.IO initialization
const io = new SocketIOServer(httpServer, {
  cors: config.socketIO.cors,
  transports: ['websocket', 'polling'],
});

// Middleware
app.use(helmet()); // Security headers
app.use(cors(config.cors)); // CORS
app.use(morgan('combined')); // Logging
app.use(requestLogger); // Custom request logger
app.use(generalLimiter); // Rate limiting
app.use(express.json({ limit: '10mb' })); // JSON parser
app.use(express.urlencoded({ limit: '10mb', extended: true })); // URL encoded parser

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

/**
 * API Routes
 */
app.use('/api', apiRoutes);

/**
 * 404 Handler
 */
app.use(notFoundHandler);

/**
 * Error Handler (must be last)
 */
app.use(errorHandler);

/**
 * Socket.IO Setup
 */
setupSocketHandlers(io);
setupContestSocket(io);

/**
 * Server Startup
 */
const PORT = config.port || 4000;
const startServer = async () => {
  try {
    httpServer.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════╗
║  CP Platform Backend Server            ║
║  Running on http://localhost:${PORT}    ║
║  Environment: ${config.nodeEnv.toUpperCase()}              ║
╚════════════════════════════════════════╝
      `);

      console.log('✓ Express server started');
      console.log('✓ Socket.IO initialized');
      console.log('✓ CORS enabled from:', config.cors.origin);
      console.log('✓ Rate limiting active');
      console.log('✓ Security headers enabled (Helmet)');
    });
  } catch (error) {
    console.error('✗ Server startup failed:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('Shutting down gracefully...');
  httpServer.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('✗ Forced shutdown');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
startServer();

export default app;
