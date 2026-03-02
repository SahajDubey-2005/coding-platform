import { verifyToken } from '../config/jwt.js';

/**
 * Authentication Middleware
 * Validates JWT token and attaches user to request
 */

export const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided. Please login.' 
      });
    }

    const decoded = verifyToken(token);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    
    next();
  } catch (error) {
    return res.status(403).json({ 
      success: false, 
      message: 'Invalid or expired token. Please login again.' 
    });
  }
};

/**
 * Optional Authentication
 * Continues if token is valid, but doesn't require it
 */
export const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = verifyToken(token);
      req.userId = decoded.id;
      req.userEmail = decoded.email;
    }
  } catch (error) {
    // Token is invalid, but continue without auth
  }

  next();
};


