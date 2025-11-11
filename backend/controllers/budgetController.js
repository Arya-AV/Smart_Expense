const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { formatSuccessResponse, formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');
const { asyncHandler } = require('../middleware/errorHandler');

// ✅ COMPLETE: Create budget with duplicate check
const createBudget = asyncHandler(async (req, res) => {
  const { user } = req;
  const { month, year } = req.body;

  try {
    // Check if budget already exists for this month/year
    const existingBudget = await Budget.findOne({ 
      userId: user._id, 
      month: parseInt(month), 
      year: parseInt(year), 
      isActive: true 
    });

    if (existingBudget) {
      return res.status(HTTP_STATUS.CONFLICT).json(
        formatErrorResponse(
          `A budget already exists for ${month}/${year}. Please edit the existing budget instead.`,
          [],
          'DUPLICATE_BUDGET'
        )
      );
    }

    // Create new budget
    const budgetData = { ...req.body, userId: user._id };
    const budget = await Budget.create(budgetData);
    
    res.status(HTTP_STATUS.CREATED).json(
      formatSuccessResponse(budget.getBudgetSummary(), 'Budget created successfully!')
    );
  } catch (error) {
    if (error.code === 11000) {
      return res.status(HTTP_STATUS.CONFLICT).json(
        formatErrorResponse(
          'A budget for this month and year already exists.',
          [],
          'DUPLICATE_BUDGET'
        )
      );
    }
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(HTTP_STATUS.BAD_REQUEST).json(
        formatErrorResponse('Validation failed', validationErrors, 'VALIDATION_ERROR')
      );
    }
    
    throw error;
  }
});

// ✅ COMPLETE: Get budgets with query support
const getBudgets = asyncHandler(async (req, res) => {
  const { budgetType, year, month } = req.query;
  const query = { userId: req.user._id, isActive: true };
  
  if (budgetType) query.budgetType = budgetType;
  if (year) query.year = parseInt(year);
  if (month) query.month = parseInt(month);

  const budgets = await Budget.find(query).sort({ createdAt: -1 });
  const budgetSummaries = budgets.map(budget => budget.getBudgetSummary());
  
  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(budgetSummaries, 'Budgets retrieved successfully')
  );
});

// ✅ NEW: Get budget with expenses aggregated for selected month/year
const getBudgetWithExpenses = asyncHandler(async (req, res) => {
  const { user } = req;
  const targetYear = req.query.year ? parseInt(req.query.year) : new Date().getFullYear();
  const targetMonth = req.query.month ? parseInt(req.query.month) : new Date().getMonth() + 1;
  
  console.log(`📊 Fetching budget for ${targetMonth}/${targetYear}`);
  
  // Find budget for specified month/year
  const budget = await Budget.findOne({
    userId: user._id,
    month: targetMonth,
    year: targetYear,
    isActive: true
  });

  if (!budget) {
    return res.status(HTTP_STATUS.OK).json(
      formatSuccessResponse(null, `No budget found for ${targetMonth}/${targetYear}`)
    );
  }

  // ✅ CRITICAL: Aggregate expenses for the selected month/year
  const startDate = new Date(targetYear, targetMonth - 1, 1); // Start of month
  const endDate = new Date(targetYear, targetMonth, 1); // Start of next month

  console.log(`📅 Aggregating expenses from ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`);

  const expensesByCategory = await Expense.aggregate([
    {
      $match: {
        userId: user._id,
        date: { $gte: startDate, $lt: endDate },
        isDeleted: { $ne: true }
      }
    },
    {
      $group: {
        _id: '$category',
        totalSpent: { $sum: '$amount' }
      }
    }
  ]);

  console.log('💰 Expenses by category:', expensesByCategory);

  // ✅ CRITICAL: Update budget with actual spending
  let totalSpent = 0;
  
  budget.categoryBudgets.forEach(categoryBudget => {
    const expenseData = expensesByCategory.find(exp => exp._id === categoryBudget.category);
    const spent = expenseData ? expenseData.totalSpent : 0;
    
    categoryBudget.spent = spent;
    categoryBudget.remaining = Math.max(0, categoryBudget.budgetLimit - spent);
    categoryBudget.isExceeded = spent > categoryBudget.budgetLimit;
    categoryBudget.exceededBy = spent > categoryBudget.budgetLimit ? spent - categoryBudget.budgetLimit : 0;
    
    totalSpent += spent;
  });

  // Update overall budget totals
  budget.totalSpent = totalSpent;
  budget.totalRemaining = Math.max(0, budget.totalBudgetLimit - totalSpent);

  // Save updated budget
  await budget.save();

  const budgetSummary = budget.getBudgetSummary();
  
  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(budgetSummary, 'Budget with expenses retrieved successfully')
  );
});

// ✅ COMPLETE: Get current budget (for current month/year)
const getCurrentBudget = asyncHandler(async (req, res) => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  
  // Redirect to getBudgetWithExpenses for current month/year
  req.query.month = currentMonth;
  req.query.year = currentYear;
  
  return getBudgetWithExpenses(req, res);
});

// ✅ COMPLETE: Update budget
const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    userId: req.user._id,
    isActive: true
  });

  if (!budget) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Budget not found', [], 'BUDGET_NOT_FOUND')
    );
  }

  Object.assign(budget, req.body);
  budget.updatedAt = new Date();
  await budget.save();

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(budget.getBudgetSummary(), 'Budget updated successfully')
  );
});

// ✅ COMPLETE: Delete budget (soft delete)
const deleteBudget = asyncHandler(async (req, res) => {
  console.log('🗑️ Delete request for budget ID:', req.params.id);
  
  const budget = await Budget.findOne({
    _id: req.params.id,
    userId: req.user._id,
    isActive: true
  });

  if (!budget) {
    console.log('❌ Budget not found for deletion');
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Budget not found or already deleted', [], 'BUDGET_NOT_FOUND')
    );
  }

  // Soft delete - mark as inactive
  budget.isActive = false;
  budget.deletedAt = new Date();
  await budget.save();

  console.log('✅ Budget deleted successfully:', budget._id);
  
  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(null, 'Budget deleted successfully')
  );
});

// ✅ COMPLETE: Get budget alerts
const getBudgetAlerts = asyncHandler(async (req, res) => {
  const targetYear = req.query.year ? parseInt(req.query.year) : new Date().getFullYear();
  const targetMonth = req.query.month ? parseInt(req.query.month) : new Date().getMonth() + 1;
  
  const budget = await Budget.findOne({
    userId: req.user._id,
    budgetType: 'monthly',
    month: targetMonth,
    year: targetYear,
    isActive: true
  });

  if (!budget) {
    return res.status(HTTP_STATUS.OK).json(
      formatSuccessResponse([], 'No active budget found')
    );
  }

  const alerts = budget.alertHistory.filter(alert => !alert.acknowledged);
  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(alerts, 'Budget alerts retrieved successfully')
  );
});

// ✅ NEW: Auto-update budget when expense is added
const updateBudgetOnExpenseAdd = async (userId, expenseAmount, expenseCategory, expenseDate) => {
  try {
    const expenseMonth = expenseDate.getMonth() + 1;
    const expenseYear = expenseDate.getFullYear();
    
    console.log('🔄 Auto-updating budget for expense:', { expenseAmount, expenseCategory, expenseMonth, expenseYear });
    
    const budget = await Budget.findOne({
      userId,
      budgetType: 'monthly',
      month: expenseMonth,
      year: expenseYear,
      isActive: true
    });
    
    if (budget) {
      const categoryBudget = budget.categoryBudgets.find(cb => cb.category === expenseCategory);
      
      if (categoryBudget) {
        categoryBudget.spent += expenseAmount;
        categoryBudget.remaining = Math.max(0, categoryBudget.budgetLimit - categoryBudget.spent);
        categoryBudget.isExceeded = categoryBudget.spent > categoryBudget.budgetLimit;
        categoryBudget.exceededBy = categoryBudget.isExceeded ? categoryBudget.spent - categoryBudget.budgetLimit : 0;
      }
      
      budget.totalSpent += expenseAmount;
      budget.totalRemaining = Math.max(0, budget.totalBudgetLimit - budget.totalSpent);
      
      await budget.save();
      console.log('✅ Budget auto-updated successfully');
    }
  } catch (error) {
    console.error('❌ Error auto-updating budget:', error);
  }
};

module.exports = {
  createBudget,
  getBudgets,
  getCurrentBudget,
  getBudgetWithExpenses, // ✅ NEW: Key method for month/year specific budgets
  updateBudget,
  deleteBudget,
  getBudgetAlerts,
  updateBudgetOnExpenseAdd // ✅ NEW: Auto-update function
};
