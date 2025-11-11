const rateLimit = require('express-rate-limit');
const { formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS } = require('../utils/constants');

// General API rate limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: formatErrorResponse(
    'Too many requests, please try again later',
    [],
    'RATE_LIMIT_EXCEEDED'
  ),
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'Too many requests, please try again later',
        [`Limit: ${req.rateLimit.limit}, Remaining: ${req.rateLimit.remaining}`],
        'RATE_LIMIT_EXCEEDED'
      )
    );
  }
});

// Strict rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 minutes
  skipSuccessfulRequests: true,
  message: formatErrorResponse(
    'Too many authentication attempts, please try again later',
    [],
    'AUTH_RATE_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'Too many authentication attempts, please try again in 15 minutes',
        [`IP: ${req.ip}`],
        'AUTH_RATE_LIMIT_EXCEEDED'
      )
    );
  }
});

// Password reset rate limiting
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 password reset attempts per hour
  message: formatErrorResponse(
    'Too many password reset attempts, please try again later',
    [],
    'PASSWORD_RESET_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'Too many password reset attempts, please try again in 1 hour',
        [],
        'PASSWORD_RESET_LIMIT_EXCEEDED'
      )
    );
  }
});

// Voice API rate limiting (more restrictive)
const voiceLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 voice requests per minute
  message: formatErrorResponse(
    'Voice API rate limit exceeded, please wait before trying again',
    [],
    'VOICE_RATE_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'Voice API rate limit exceeded, please wait 1 minute',
        [],
        'VOICE_RATE_LIMIT_EXCEEDED'
      )
    );
  }
});

// AI API rate limiting
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15, // 15 AI requests per minute
  message: formatErrorResponse(
    'AI API rate limit exceeded, please wait before trying again',
    [],
    'AI_RATE_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'AI API rate limit exceeded, please wait 1 minute',
        [],
        'AI_RATE_LIMIT_EXCEEDED'
      )
    );
  }
});

// Export rate limiting (prevent abuse)
const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 exports per hour for free users
  skip: (req) => {
    // Skip rate limiting for premium users
    return req.user && req.user.isPremium;
  },
  message: formatErrorResponse(
    'Export limit exceeded. Upgrade to premium for unlimited exports.',
    [],
    'EXPORT_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'Export limit exceeded. Upgrade to premium for unlimited exports.',
        [],
        'EXPORT_LIMIT_EXCEEDED'
      )
    );
  }
});

// File upload rate limiting
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 file uploads per 15 minutes
  message: formatErrorResponse(
    'File upload limit exceeded, please try again later',
    [],
    'UPLOAD_RATE_LIMIT_EXCEEDED'
  ),
  handler: (req, res) => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
      formatErrorResponse(
        'File upload limit exceeded, please try again in 15 minutes',
        [],
        'UPLOAD_RATE_LIMIT_EXCEEDED'
      )
    );
  }
});

module.exports = {
  generalLimiter,
  authLimiter,
  passwordResetLimiter,
  voiceLimiter,
  aiLimiter,
  exportLimiter,
  uploadLimiter
};
