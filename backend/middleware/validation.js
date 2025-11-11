const { formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../utils/constants');

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false, // Show all validation errors
      stripUnknown: true, // Remove unknown fields
      allowUnknown: false
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context.value
      }));

      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        formatErrorResponse(ERROR_MESSAGES.VALIDATION_ERROR, errorDetails, 'VALIDATION_ERROR')
      );
    }

    next();
  };
};

// Validate query parameters
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context.value
      }));

      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        formatErrorResponse('Invalid query parameters', errorDetails, 'QUERY_VALIDATION_ERROR')
      );
    }

    next();
  };
};

// Validate route parameters
const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context.value
      }));

      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        formatErrorResponse('Invalid route parameters', errorDetails, 'PARAMS_VALIDATION_ERROR')
      );
    }

    next();
  };
};

// Sanitize input data
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value
      .trim()
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ''); // remove scripts
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue); // ✅ keep arrays intact
  }
  if (typeof value === 'object' && value !== null) {
    const sanitized = {};
    for (const [key, val] of Object.entries(value)) {
      sanitized[key] = sanitizeValue(val);
    }
    return sanitized;
  }
  return value;
};

// Middleware to sanitize req.body
const sanitizeInput = (req, res, next) => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  next();
};


// Check content type for JSON endpoints
const requireJSON = (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    if (!req.is('application/json')) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        formatErrorResponse('Content-Type must be application/json', [], 'INVALID_CONTENT_TYPE')
      );
    }
  }
  next();
};

module.exports = {
  validate,
  validateQuery,
  validateParams,
  sanitizeInput,
  requireJSON
};
