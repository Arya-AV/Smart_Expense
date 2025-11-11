const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  getSpendingTrends,
  getCategoryAnalysis,
  exportData
} = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticate);

// Analytics endpoints
router.get('/dashboard', getDashboardData);
router.get('/trends', getSpendingTrends);
router.get('/categories', getCategoryAnalysis);
router.get('/export', exportData);

module.exports = router;
