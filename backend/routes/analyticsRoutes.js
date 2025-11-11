const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  getSpendingTrends,
  getCategoryAnalysis
} = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validation');
const { generalLimiter } = require('../middleware/rateLimiter');

// Apply middleware to all routes
router.use(authenticate);
router.use(sanitizeInput);
router.use(generalLimiter);

// Analytics endpoints
router.get('/dashboard', getDashboardData);
router.get('/trends', getSpendingTrends);
router.get('/categories', getCategoryAnalysis);

module.exports = router;
