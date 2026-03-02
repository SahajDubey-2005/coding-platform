import rateLimit from 'express-rate-limit';
import config from '../config/config.js';

/**
 * Rate Limiting Middlewares
 * Prevent abuse and DDoS attacks
 */

// General rate limiter
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later.',
  skipSuccessfulRequests: true,
});

// Code submission limiter
export const submitLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 submissions per minute
  message: 'Too many submissions, please slow down.',
});

// AI request limiter (stricter for expensive operations)
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 AI requests per minute
  message: 'AI service rate limit exceeded. Try again later.',
  skipSuccessfulRequests: false,
});

export default {
  generalLimiter,
  authLimiter,
  submitLimiter,
  aiLimiter,
};
