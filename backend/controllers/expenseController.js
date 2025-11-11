const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const { categorizeExpense } = require('../services/aiService');
const { formatExpenseForAPI, formatSuccessResponse, formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const { getCurrentMonthRange } = require('../utils/helpers');

// ✅ ENHANCED: Create expense with budget integration
const createExpense = asyncHandler(async (req, res) => {
  const expenseData = { ...req.body, userId: req.user._id };

  // AI categorization if needed
  if (!expenseData.category && expenseData.description) {
    try {
      expenseData.category = await categorizeExpense(expenseData.description);
      expenseData.isAiCategorized = true;
      expenseData.aiConfidence = 0.8;
    } catch (error) {
      console.warn('AI categorization failed:', error.message);
      expenseData.category = 'Others';
      expenseData.isAiCategorized = false;
    }
  }

  const expense = await Expense.create(expenseData);

  // ✅ NEW: Update budget spending immediately
  await updateBudgetSpending(req.user._id, expense.category, expense.amount);

  res.status(HTTP_STATUS.CREATED).json(
    formatSuccessResponse(expense.toJSON(), SUCCESS_MESSAGES.EXPENSE_ADDED)
  );
});

// Get user expenses with proper filtering
const getExpenses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, category, search } = req.query;
  const userId = req.user._id;

  const filter = { userId, isDeleted: { $ne: true } };
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }

  const expenses = await Expense.find(filter)
    .sort({ date: -1, createdAt: -1 })
    .limit(parseInt(limit));

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse({
      expenses: expenses.map(exp => exp.toJSON()),
      total: expenses.length
    }, `Found ${expenses.length} expenses`)
  );
});

// Get single expense
const getExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    userId: req.user._id,
    isDeleted: { $ne: true }
  });

  if (!expense) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Expense not found', [], 'EXPENSE_NOT_FOUND')
    );
  }

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(expense.toJSON(), 'Expense retrieved successfully')
  );
});

// Update expense
const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    userId: req.user._id,
    isDeleted: { $ne: true }
  });

  if (!expense) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Expense not found', [], 'EXPENSE_NOT_FOUND')
    );
  }

  const oldCategory = expense.category;
  const oldAmount = expense.amount;

  Object.assign(expense, req.body);
  expense.editHistory.push({
    editedAt: new Date(),
    editedBy: req.user._id,
    changes: req.body
  });
  
  await expense.save();

  // ✅ Update budget for both old and new values
  if (oldCategory !== expense.category || oldAmount !== expense.amount) {
    await updateBudgetSpending(req.user._id, oldCategory, -oldAmount);
    await updateBudgetSpending(req.user._id, expense.category, expense.amount);
  }

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(expense.toJSON(), SUCCESS_MESSAGES.EXPENSE_UPDATED)
  );
});

// Delete expense (soft delete)
const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    userId: req.user._id,
    isDeleted: { $ne: true }
  });

  if (!expense) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Expense not found', [], 'EXPENSE_NOT_FOUND')
    );
  }

  expense.isDeleted = true;
  expense.deletedAt = new Date();
  await expense.save();

  // ✅ Update budget by subtracting the deleted expense
  await updateBudgetSpending(req.user._id, expense.category, -expense.amount);

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(null, SUCCESS_MESSAGES.EXPENSE_DELETED)
  );
});

// Process voice input
const processVoiceInput = asyncHandler(async (req, res) => {
  const { transcribedText } = req.body;
  
  if (!transcribedText) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatErrorResponse('Transcribed text is required', [], 'MISSING_TEXT')
    );
  }

  try {
    const amountMatch = transcribedText.match(/(\d+(?:\.\d{2})?)/);
    const extractedAmount = amountMatch ? parseFloat(amountMatch[1]) : null;

    let suggestedCategory = 'Others';
    try {
      suggestedCategory = await categorizeExpense(transcribedText);
    } catch (error) {
      console.warn('AI categorization failed:', error.message);
    }

    res.status(HTTP_STATUS.OK).json(
      formatSuccessResponse({
        originalText: transcribedText,
        extractedAmount,
        suggestedCategory,
        confidence: 0.85
      }, 'Voice input processed successfully')
    );
  } catch (error) {
    res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatErrorResponse(error.message, [], 'VOICE_PROCESSING_ERROR')
    );
  }
});

// Get category statistics
const getExpenseCategories = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const { start, end } = startDate && endDate ? 
    { start: new Date(startDate), end: new Date(endDate) } : 
    getCurrentMonthRange();

  const categoryStats = await Expense.aggregate([
    {
      $match: {
        userId: req.user._id,
        date: { $gte: start, $lte: end },
        isDeleted: { $ne: true }
      }
    },
    {
      $group: {
        _id: '$category',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' }
      }
    },
    {
      $sort: { totalAmount: -1 }
    }
  ]);

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(categoryStats, 'Category statistics retrieved successfully')
  );
});

// Bulk delete expenses
const bulkDeleteExpenses = asyncHandler(async (req, res) => {
  const { expenseIds } = req.body;
  
  if (!expenseIds || !Array.isArray(expenseIds)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatErrorResponse('Valid expense IDs array is required', [], 'INVALID_INPUT')
    );
  }

  const result = await Expense.updateMany(
    {
      _id: { $in: expenseIds },
      userId: req.user._id,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    }
  );

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse({
      deletedCount: result.modifiedCount
    }, `${result.modifiedCount} expenses deleted successfully`)
  );
});

// ✅ ENHANCED: Helper function to update budget spending with alerts
const updateBudgetSpending = async (userId, category, amount) => {
  try {
    const currentDate = new Date();
    const currentBudget = await Budget.findOne({
      userId: userId,
      budgetType: 'monthly',
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
      isActive: true
    });

    if (currentBudget) {
      await currentBudget.updateCategorySpending(category, amount);
      
      const alerts = currentBudget.checkAndCreateAlerts();
      if (alerts.length > 0) {
        console.log(`🚨 Generated ${alerts.length} budget alerts for user ${userId}`);
      }
    }
  } catch (error) {
    console.error('Budget update error:', error.message);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  processVoiceInput,
  getExpenseCategories,
  bulkDeleteExpenses
};
