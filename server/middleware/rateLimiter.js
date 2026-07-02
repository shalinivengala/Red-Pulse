import rateLimit from 'express-rate-limit';

// General API rate limiter - 100 requests per 15 minutes
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => req.user?.role === 'admin', // Skip rate limiting for admins
});

// Auth rate limiter - 5 requests per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Email verification rate limiter - 3 requests per hour
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: { success: false, message: 'Too many email requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Emergency request rate limiter - 10 requests per hour
export const emergencyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many emergency requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Search rate limiter - 30 requests per minute
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { success: false, message: 'Too many search requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Chat rate limiter - 50 messages per minute
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many messages, please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export default generalLimiter;
