const { formatCurrency, formatDate, capitalizeWords } = require('./helpers');
const { CURRENCY_SYMBOLS } = require('./constants');

/**
 * Format expense data for API response
 * @param {object} expense - Expense object from database
 * @returns {object} Formatted expense object
 */
const formatExpenseForAPI = (expense) => {
  if (!expense) return null;
  
  return {
    id: expense._id,
    amount: expense.amount,
    formattedAmount: formatCurrency(expense.amount),
    description: capitalizeWords(expense.description),
    category: expense.category,
    date: expense.date,
    formattedDate: formatDate(expense.date),
    paymentMethod: expense.paymentMethod,
    location: expense.location || null,
    notes: expense.notes || null,
    isRecurring: expense.isRecurring,
    recurringType: expense.recurringType || null,
    isAiCategorized: expense.isAiCategorized,
    aiConfidence: expense.aiConfidence || null,
    isVoiceAdded: expense.isVoiceAdded,
    currency: expense.currency,
    createdAt: expense.createdAt,
    updatedAt: expense.updatedAt
  };
};

/**
 * Format group data for API response
 * @param {object} group - Group object from database
 * @returns {object} Formatted group object
 */
const formatGroupForAPI = (group) => {
  if (!group) return null;
  
  return {
    id: group._id,
    name: capitalizeWords(group.name),
    description: group.description || null,
    groupType: group.groupType,
    adminId: group.adminId,
    members: group.members.map(member => ({
      userId: member.userId,
      name: capitalizeWords(member.name),
      email: member.email,
      joinedAt: member.joinedAt,
      isActive: member.isActive,
      canAddExpenses: member.canAddExpenses,
      canViewAllExpenses: member.canViewAllExpenses,
      canSettleUp: member.canSettleUp
    })),
    memberCount: group.memberCount || group.members.filter(m => m.isActive).length,
    totalExpenses: group.totalExpenses,
    totalAmount: group.totalAmount,
    formattedTotalAmount: formatCurrency(group.totalAmount),
    currency: group.currency,
    lastActivityAt: group.lastActivityAt,
    createdAt: group.createdAt,
    isAdmin: false, // Will be set by controller based on current user
    isMember: false // Will be set by controller based on current user
  };
};

/**
 * Format budget data for API response
 * @param {object} budget - Budget object from database
 * @returns {object} Formatted budget object
 */
const formatBudgetForAPI = (budget) => {
  if (!budget) return null;
  
  return {
    id: budget._id,
    budgetType: budget.budgetType,
    month: budget.month,
    year: budget.year,
    week: budget.week,
    date: budget.date,
    categoryBudgets: budget.categoryBudgets.map(cb => ({
      category: cb.category,
      budgetLimit: cb.budgetLimit,
      formattedBudgetLimit: formatCurrency(cb.budgetLimit),
      spent: cb.spent,
      formattedSpent: formatCurrency(cb.spent),
      remaining: cb.remaining,
      formattedRemaining: formatCurrency(cb.remaining),
      utilizationPercentage: cb.budgetLimit > 0 ? 
        Math.round((cb.spent / cb.budgetLimit) * 100) : 0,
      warningThreshold: cb.warningThreshold,
      isExceeded: cb.isExceeded,
      exceededBy: cb.exceededBy,
      formattedExceededBy: cb.exceededBy ? formatCurrency(cb.exceededBy) : null,
      exceededAt: cb.exceededAt
    })),
    totalBudgetLimit: budget.totalBudgetLimit,
    formattedTotalBudgetLimit: formatCurrency(budget.totalBudgetLimit),
    totalSpent: budget.totalSpent,
    formattedTotalSpent: formatCurrency(budget.totalSpent),
    totalRemaining: budget.totalRemaining,
    formattedTotalRemaining: formatCurrency(budget.totalRemaining),
    utilizationPercentage: budget.utilizationPercentage,
    budgetStatus: budget.budgetStatus,
    enableRollover: budget.enableRollover,
    enableAlerts: budget.enableAlerts,
    currency: budget.currency,
    isActive: budget.isActive,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt
  };
};

/**
 * Format settlement data for API response
 * @param {object} settlement - Settlement object from database
 * @returns {object} Formatted settlement object
 */
const formatSettlementForAPI = (settlement) => {
  if (!settlement) return null;
  
  return {
    id: settlement._id,
    groupId: settlement.groupId,
    payer: {
      userId: settlement.payer.userId,
      name: capitalizeWords(settlement.payer.name),
      email: settlement.payer.email
    },
    payee: {
      userId: settlement.payee.userId,
      name: capitalizeWords(settlement.payee.name),
      email: settlement.payee.email
    },
    amount: settlement.amount,
    formattedAmount: formatCurrency(settlement.amount),
    currency: settlement.currency,
    status: settlement.status,
    settlementMethod: settlement.settlementMethod,
    description: settlement.description,
    notes: settlement.notes,
    transactionId: settlement.transactionId,
    transactionDate: settlement.transactionDate,
    formattedTransactionDate: settlement.transactionDate ? 
      formatDate(settlement.transactionDate) : null,
    payerConfirmation: settlement.payerConfirmation,
    payeeConfirmation: settlement.payeeConfirmation,
    isBothConfirmed: settlement.isBothConfirmed,
    ageInDays: settlement.ageInDays,
    reminderCount: settlement.reminderCount,
    lastReminderSent: settlement.lastReminderSent,
    createdAt: settlement.createdAt,
    updatedAt: settlement.updatedAt
  };
};

/**
 * Format user data for API response (remove sensitive info)
 * @param {object} user - User object from database
 * @returns {object} Formatted user object
 */
const formatUserForAPI = (user) => {
  if (!user) return null;
  
  return {
    id: user._id,
    fullName: capitalizeWords(user.fullName),
    email: user.email,
    phoneNumber: user.phoneNumber,
    selectedCategories: user.selectedCategories,
    defaultCurrency: user.defaultCurrency,
    subscriptionType: user.subscriptionType,
    isPremium: user.isPremium,
    subscriptionExpires: user.subscriptionExpires,
    monthlyExpenseCount: user.monthlyExpenseCount,
    activeGroupCount: user.activeGroupCount,
    canAddExpense: user.canAddExpense(),
    canCreateGroup: user.canCreateGroup(),
    profilePicture: user.profilePicture,
    timezone: user.timezone,
    language: user.language,
    emailNotifications: user.emailNotifications,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    // Don't include: password, tokens, sensitive data
  };
};

/**
 * Format dashboard data for API response
 * @param {object} dashboardData - Dashboard data object
 * @returns {object} Formatted dashboard data
 */
const formatDashboardForAPI = (dashboardData) => {
  const {
    todayExpenses,
    weekExpenses,
    monthExpenses,
    recentTransactions,
    categoryBreakdown,
    budgetSummary
  } = dashboardData;
  
  return {
    todaySummary: {
      totalSpent: todayExpenses.total || 0,
      formattedTotalSpent: formatCurrency(todayExpenses.total || 0),
      transactionCount: todayExpenses.count || 0,
      avgAmount: todayExpenses.count > 0 ? 
        (todayExpenses.total / todayExpenses.count) : 0,
      formattedAvgAmount: formatCurrency(
        todayExpenses.count > 0 ? 
        (todayExpenses.total / todayExpenses.count) : 0
      )
    },
    
    weeklySummary: {
      totalSpent: weekExpenses.total || 0,
      formattedTotalSpent: formatCurrency(weekExpenses.total || 0),
      transactionCount: weekExpenses.count || 0,
      dailyAverage: (weekExpenses.total || 0) / 7,
      formattedDailyAverage: formatCurrency((weekExpenses.total || 0) / 7)
    },
    
    monthlySummary: {
      totalSpent: monthExpenses.total || 0,
      formattedTotalSpent: formatCurrency(monthExpenses.total || 0),
      transactionCount: monthExpenses.count || 0,
      dailyAverage: monthExpenses.count > 0 ? 
        (monthExpenses.total / new Date().getDate()) : 0,
      formattedDailyAverage: formatCurrency(
        monthExpenses.count > 0 ? 
        (monthExpenses.total / new Date().getDate()) : 0
      )
    },
    
    recentTransactions: recentTransactions.map(formatExpenseForAPI),
    
    categoryBreakdown: Object.entries(categoryBreakdown || {}).map(([category, data]) => ({
      category,
      amount: data.amount,
      formattedAmount: formatCurrency(data.amount),
      count: data.count,
      percentage: data.percentage
    })),
    
    budgetStatus: budgetSummary ? {
      utilizationPercentage: budgetSummary.utilizationPercentage || 0,
      status: budgetSummary.status || 'healthy',
      totalBudget: budgetSummary.totalBudget || 0,
      formattedTotalBudget: formatCurrency(budgetSummary.totalBudget || 0),
      totalSpent: budgetSummary.totalSpent || 0,
      formattedTotalSpent: formatCurrency(budgetSummary.totalSpent || 0),
      remaining: budgetSummary.totalRemaining || 0,
      formattedRemaining: formatCurrency(budgetSummary.totalRemaining || 0)
    } : null
  };
};

/**
 * Format analytics data for charts
 * @param {object} analyticsData - Raw analytics data
 * @returns {object} Chart-ready data
 */
const formatAnalyticsForCharts = (analyticsData) => {
  const { categoryData, trendData, comparisonData } = analyticsData;
  
  return {
    // Pie chart data for categories
    categoryChart: {
      labels: Object.keys(categoryData || {}),
      datasets: [{
        data: Object.values(categoryData || {}).map(item => item.amount),
        backgroundColor: [
          '#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6',
          '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6B7280'
        ]
      }]
    },
    
    // Line chart data for trends
    trendChart: {
      labels: trendData?.dates || [],
      datasets: [{
        label: 'Daily Spending',
        data: trendData?.amounts || [],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      }]
    },
    
    // Bar chart for comparison
    comparisonChart: {
      labels: comparisonData?.labels || [],
      datasets: [{
        label: 'This Month',
        data: comparisonData?.thisMonth || [],
        backgroundColor: '#10B981'
      }, {
        label: 'Last Month',
        data: comparisonData?.lastMonth || [],
        backgroundColor: '#6B7280'
      }]
    }
  };
};

/**
 * Format error response
 * @param {string} message - Error message
 * @param {Array} details - Error details array
 * @param {string} code - Error code
 * @returns {object} Formatted error response
 */
const formatErrorResponse = (message, details = [], code = 'GENERAL_ERROR') => {
  return {
    success: false,
    error: {
      message,
      code,
      details,
      timestamp: new Date().toISOString()
    }
  };
};

/**
 * Format success response
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @returns {object} Formatted success response
 */
const formatSuccessResponse = (data, message = 'Success') => {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  };
};

module.exports = {
  formatExpenseForAPI,
  formatGroupForAPI,
  formatBudgetForAPI,
  formatSettlementForAPI,
  formatUserForAPI,
  formatDashboardForAPI,
  formatAnalyticsForCharts,
  formatErrorResponse,
  formatSuccessResponse
};
