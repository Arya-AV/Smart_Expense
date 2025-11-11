const express = require('express');
const router = express.Router();
const { categorizeExpenseEndpoint } = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validation');
const { aiLimiter } = require('../middleware/rateLimiter');

// Apply middleware to all routes
router.use(authenticate);
router.use(sanitizeInput);
router.use(aiLimiter);

// AI endpoints
router.post('/categorize', categorizeExpenseEndpoint);

module.exports = router;
