const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyToken } = require('../config/jwt');
const { formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../utils/constants');

// Verify JWT token and authenticate user
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        formatErrorResponse(ERROR_MESSAGES.INVALID_CREDENTIALS, [], 'NO_TOKEN')
      );
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json(
        formatErrorResponse(ERROR_MESSAGES.USER_NOT_FOUND, [], 'USER_NOT_FOUND')
      );
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(HTTP_STATUS.UNAUTHORIZED).json(
      formatErrorResponse(ERROR_MESSAGES.INVALID_CREDENTIALS, [error.message], 'INVALID_TOKEN')
    );
  }
};

// Check if user is premium
const requirePremium = async (req, res, next) => {
  if (!req.user) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json(
      formatErrorResponse(ERROR_MESSAGES.INVALID_CREDENTIALS, [], 'NOT_AUTHENTICATED')
    );
  }

  if (!req.user.isPremium) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Premium subscription required', [], 'PREMIUM_REQUIRED')
    );
  }

  next();
};

// Check free tier limits
const checkExpenseLimit = async (req, res, next) => {
  if (!req.user) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json(
      formatErrorResponse(ERROR_MESSAGES.INVALID_CREDENTIALS, [], 'NOT_AUTHENTICATED')
    );
  }

  if (req.user.isPremium) {
    return next();
  }

  if (!req.user.canAddExpense()) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse(ERROR_MESSAGES.EXPENSE_LIMIT_EXCEEDED, [], 'LIMIT_EXCEEDED')
    );
  }

  next();
};

// Check group creation limit
const checkGroupLimit = async (req, res, next) => {
  if (!req.user) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json(
      formatErrorResponse(ERROR_MESSAGES.INVALID_CREDENTIALS, [], 'NOT_AUTHENTICATED')
    );
  }

  if (req.user.isPremium) {
    return next();
  }

  if (!req.user.canCreateGroup()) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse(ERROR_MESSAGES.GROUP_LIMIT_EXCEEDED, [], 'LIMIT_EXCEEDED')
    );
  }

  next();
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user) {
        req.user = user;
        req.token = token;
      }
    }
    
    next();
  } catch (error) {
    // Don't fail, just continue without user
    next();
  }
};

module.exports = {
  authenticate,
  requirePremium,
  checkExpenseLimit,
  checkGroupLimit,
  optionalAuth
};
