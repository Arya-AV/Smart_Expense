const express = require('express');
const router = express.Router();
const {
  createBudget,
  getBudgets,
  getCurrentBudget,
  getBudgetWithExpenses, // ✅ NEW: Import the new method
  updateBudget,
  deleteBudget,
  getBudgetAlerts
} = require('../controllers/budgetController');
const { authenticate } = require('../middleware/auth');
const { validate, sanitizeInput } = require('../middleware/validation');
const { generalLimiter } = require('../middleware/rateLimiter');
const { budgetSchema } = require('../utils/validators');

// Apply middleware to all routes
router.use(authenticate);
router.use(sanitizeInput);
router.use(generalLimiter);

// Budget management routes
router.post('/', validate(budgetSchema), createBudget);
router.get('/', getBudgets);
router.get('/current', getCurrentBudget);
router.get('/with-expenses', getBudgetWithExpenses); // ✅ NEW: Route for month/year specific budgets
router.get('/alerts', getBudgetAlerts);
router.put('/:id', validate(budgetSchema), updateBudget);
router.delete('/:id', deleteBudget);

module.exports = router;
