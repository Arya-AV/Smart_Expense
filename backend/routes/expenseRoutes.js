const express = require('express');
const router = express.Router();
const {
  createExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  processVoiceInput,
  getExpenseCategories
} = require('../controllers/expenseController');
const { authenticate, checkExpenseLimit } = require('../middleware/auth');
const { validate, sanitizeInput } = require('../middleware/validation');
const { generalLimiter, voiceLimiter } = require('../middleware/rateLimiter');
const { expenseSchema, voiceInputSchema } = require('../utils/validators');

// Apply middleware to all routes
router.use(authenticate);
router.use(sanitizeInput);
router.use(generalLimiter);

// Expense CRUD operations
router.post('/', checkExpenseLimit, validate(expenseSchema), createExpense);
router.get('/', getExpenses);
router.get('/categories/stats', getExpenseCategories);
router.get('/:id', getExpense);
router.put('/:id', validate(expenseSchema), updateExpense);
router.delete('/:id', deleteExpense);

// Voice input processing
router.post('/voice', voiceLimiter, validate(voiceInputSchema), processVoiceInput);

module.exports = router;
