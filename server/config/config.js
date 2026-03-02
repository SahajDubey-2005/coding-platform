import dotenv from 'dotenv';

dotenv.config();

/**
 * Server Configuration
 * Centralized environment and app configuration
 */

const config = {
  // Server
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    name: process.env.DB_NAME || 'cp_platform',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_in_production',
    expire: process.env.JWT_EXPIRE || '7d',
  },
  
  // Code Execution
  codeExecution: {
    timeout: parseInt(process.env.CODE_EXECUTION_TIMEOUT, 10) || 5000,
    maxOutputSize: parseInt(process.env.MAX_OUTPUT_SIZE, 10) || 10000,
    maxCodeSize: parseInt(process.env.MAX_CODE_SIZE, 10) || 1048576,
  },
  
  // AI Service
  aiService: {
    url: process.env.AI_SERVICE_URL || 'https://api.openai.com/v1/completions',
    apiKey: process.env.AI_API_KEY || '',
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW, 10) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
  
  // File Upload
  fileUpload: {
    maxReplayDataSize: parseInt(process.env.MAX_REPLAY_DATA_SIZE, 10) || 5242880, // 5MB
  },
  
  // CORS
  cors: {
    origin: process.env.NODE_ENV === 'development' 
      ? /localhost/ // Allow all localhost origins in development
      : process.env.CLIENT_URL || 'http://localhost:5175',
    credentials: true,
  },
  
  // Socket.IO
  socketIO: {
    cors: {
      origin: process.env.NODE_ENV === 'development' 
        ? /localhost/ // Allow all localhost origins in development
        : process.env.CLIENT_URL || 'http://localhost:5175',
      credentials: true,
    },
  },
};

export default config;
