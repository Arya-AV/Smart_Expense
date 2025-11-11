const { formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../utils/constants');

// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = formatErrorResponse(message, [], 'RESOURCE_NOT_FOUND');
    return res.status(HTTP_STATUS.NOT_FOUND).json(error);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    let message = 'Duplicate field value entered';
    
    if (field === 'email') {
      message = ERROR_MESSAGES.EMAIL_ALREADY_EXISTS;
    } else if (field === 'phoneNumber') {
      message = ERROR_MESSAGES.PHONE_ALREADY_EXISTS;
    }
    
    error = formatErrorResponse(message, [`${field}: ${err.keyValue[field]}`], 'DUPLICATE_FIELD');
    return res.status(HTTP_STATUS.CONFLICT).json(error);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
  console.error('ValidationError details:', err.errors); // 👈 add this
  const message = Object.values(err.errors).map(val => val.message).join(', ');
  error = formatErrorResponse(message, [], 'VALIDATION_ERROR');
  return res.status(HTTP_STATUS.BAD_REQUEST).json(error);
}

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = ERROR_MESSAGES.INVALID_CREDENTIALS;
    error = formatErrorResponse(message, [], 'INVALID_TOKEN');
    return res.status(HTTP_STATUS.UNAUTHORIZED).json(error);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = formatErrorResponse(message, [], 'TOKEN_EXPIRED');
    return res.status(HTTP_STATUS.UNAUTHORIZED).json(error);
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File size too large';
    error = formatErrorResponse(message, [], 'FILE_TOO_LARGE');
    return res.status(HTTP_STATUS.BAD_REQUEST).json(error);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Unexpected field in file upload';
    error = formatErrorResponse(message, [], 'UNEXPECTED_FILE_FIELD');
    return res.status(HTTP_STATUS.BAD_REQUEST).json(error);
  }

  // Database connection errors
  if (err.name === 'MongoError' || err.name === 'MongoServerError') {
    const message = 'Database error occurred';
    error = formatErrorResponse(message, [], 'DATABASE_ERROR');
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
  }

  // Network timeout errors
  if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
    const message = 'Request timeout';
    error = formatErrorResponse(message, [], 'TIMEOUT_ERROR');
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
  }

  // AI API errors
  if (err.message.includes('AI API') || err.message.includes('ChatAnywhere')) {
    const message = 'AI service temporarily unavailable';
    error = formatErrorResponse(message, [], 'AI_SERVICE_ERROR');
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
  }

  // Voice API errors
  if (err.message.includes('Speech') || err.message.includes('Voice')) {
    const message = 'Voice recognition service unavailable';
    error = formatErrorResponse(message, [], 'VOICE_SERVICE_ERROR');
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
  }

  // Email service errors
  if (err.message.includes('Email') || err.message.includes('SMTP')) {
    const message = 'Email service unavailable';
    error = formatErrorResponse(message, [], 'EMAIL_SERVICE_ERROR');
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
  }

  // Default server error
  error = formatErrorResponse(
    err.message || ERROR_MESSAGES.SERVER_ERROR,
    [],
    'INTERNAL_SERVER_ERROR'
  );
  
  res.status(err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(error);
};

// 404 handler for undefined routes
const notFound = (req, res, next) => {
  const message = `Route ${req.originalUrl} not found`;
  const error = formatErrorResponse(message, [], 'ROUTE_NOT_FOUND');
  res.status(HTTP_STATUS.NOT_FOUND).json(error);
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Request logging middleware
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log request
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  
  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(
      `${new Date().toISOString()} - ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
    );
  });
  
  next();
};

// Health check middleware
const healthCheck = (req, res) => {
  const healthData = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
    }
  };

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Server is healthy',
    data: healthData
  });
};

module.exports = {
  errorHandler,
  notFound,
  asyncHandler,
  requestLogger,
  healthCheck
};
