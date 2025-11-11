const express = require('express');
const router = express.Router();
const {
  createGroup,
  getUserGroups,
  getGroup,
  addGroupExpense,
  getGroupExpenses,
  getGroupBalances,
  createSettlement,
  completeSettlement,
  deleteGroup
} = require('../controllers/groupController');
const { authenticate, checkGroupLimit } = require('../middleware/auth');
const { validate, sanitizeInput } = require('../middleware/validation');
const { generalLimiter } = require('../middleware/rateLimiter');
const { groupSchema, groupExpenseSchema, settlementSchema } = require('../utils/validators');

// Apply middleware to all routes
router.use(authenticate);
router.use(sanitizeInput);
router.use(generalLimiter);

// Group management
router.post('/', checkGroupLimit, createGroup);
router.get('/', getUserGroups);
router.get('/:id', getGroup);
router.delete('/:id', deleteGroup);

// Group expenses
router.post('/:id/expenses', addGroupExpense);
router.get('/:id/expenses', getGroupExpenses);

// Group balances and settlements
router.get('/:id/balances', getGroupBalances);
router.post('/:id/settlements', validate(settlementSchema), createSettlement);
router.post('/settlements/:settlementId/complete', completeSettlement);

module.exports = router;
