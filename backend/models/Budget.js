const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  // Basic Information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  
  // Budget Period
  budgetType: {
    type: String,
    required: [true, 'Budget type is required'],
    enum: ['monthly', 'weekly', 'daily', 'yearly']
  },
  month: {
    type: Number,
    required: function() { return this.budgetType === 'monthly' || this.budgetType === 'yearly'; },
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: function() { return this.budgetType === 'monthly' || this.budgetType === 'yearly'; },
    min: 2020,
    max: 2050
  },

  // Category-wise Budget Limits
  categoryBudgets: [{
    category: {
      type: String,
      required: true,
      enum: [
        'Food & Dining', 'Transportation', 'Groceries', 'Rent & Utilities',
        'Shopping & Clothing', 'Entertainment', 'Healthcare', 'Education',
        'Investments', 'Gifts & Donations', 'Maintenance', 'Bills & Subscriptions',
        'Travel', 'Business', 'Others'
      ]
    },
    budgetLimit: {
      type: Number,
      required: true,
      min: [0, 'Budget limit cannot be negative']
    },
    spent: {
      type: Number,
      default: 0,
      min: [0, 'Spent amount cannot be negative']
    },
    remaining: {
      type: Number,
      default: 0
    },
    warningThreshold: {
      type: Number,
      default: 80,
      min: 0,
      max: 100
    },
    isExceeded: {
      type: Boolean,
      default: false
    },
    exceededAt: Date,
    exceededBy: {
      type: Number,
      default: 0
    }
  }],

  // Overall Budget
  totalBudgetLimit: {
    type: Number,
    required: [true, 'Total budget limit is required'],
    min: [0, 'Total budget limit cannot be negative']
  },
  totalSpent: {
    type: Number,
    default: 0,
    min: [0, 'Total spent cannot be negative']
  },
  totalRemaining: {
    type: Number,
    default: 0
  },

  // Budget Settings
  enableRollover: {
    type: Boolean,
    default: false
  },
  rolloverAmount: {
    type: Number,
    default: 0
  },

  // Alert Settings
  enableAlerts: {
    type: Boolean,
    default: true
  },
  alertThresholds: {
    warning: {
      type: Number,
      default: 80,
      min: 0,
      max: 100
    },
    critical: {
      type: Number,
      default: 95,
      min: 0,
      max: 100
    }
  },
  
  // Alert History
  alertHistory: [{
    type: {
      type: String,
      enum: ['warning', 'critical', 'exceeded']
    },
    category: String,
    message: String,
    triggeredAt: { type: Date, default: Date.now },
    acknowledged: { type: Boolean, default: false }
  }],

  // Goals and Savings
  savingsGoal: {
    targetAmount: Number,
    currentAmount: { type: Number, default: 0 },
    goalDeadline: Date,
    description: String
  },

  // Currency
  currency: {
    type: String,
    default: '₹'
  },

  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  deletedAt: Date,

  // Notes
  notes: {
    type: String,
    maxLength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ✅ CRITICAL: Compound unique index to prevent duplicate budgets
budgetSchema.index({ userId: 1, budgetType: 1, year: 1, month: 1 }, { unique: true });
budgetSchema.index({ userId: 1, isActive: 1 });

// Virtual for budget utilization percentage
budgetSchema.virtual('utilizationPercentage').get(function() {
  if (this.totalBudgetLimit === 0) return 0;
  return Math.round((this.totalSpent / this.totalBudgetLimit) * 100);
});

// Virtual for budget status
budgetSchema.virtual('budgetStatus').get(function() {
  const utilization = this.utilizationPercentage;
  if (utilization >= 100) return 'exceeded';
  if (utilization >= this.alertThresholds.critical) return 'critical';
  if (utilization >= this.alertThresholds.warning) return 'warning';
  return 'healthy';
});

// ✅ CRITICAL: Method to get budget summary WITH _id
budgetSchema.methods.getBudgetSummary = function() {
  return {
    _id: this._id,  // ✅ CRITICAL: Include _id for deletion
    id: this._id,   // ✅ BACKUP: Also include as 'id'
    totalBudget: this.totalBudgetLimit,
    totalSpent: this.totalSpent,
    totalRemaining: this.totalRemaining,
    utilizationPercentage: this.utilizationPercentage,
    status: this.budgetStatus,
    categoryBudgets: this.categoryBudgets,  // ✅ CRITICAL: Include categoryBudgets array
    categoryBreakdown: this.categoryBudgets.map(cb => ({
      category: cb.category,
      budgetLimit: cb.budgetLimit,
      spent: cb.spent,
      remaining: cb.remaining,
      utilizationPercentage: cb.budgetLimit > 0 ? Math.round((cb.spent / cb.budgetLimit) * 100) : 0,
      isExceeded: cb.isExceeded,
      exceededBy: cb.exceededBy
    })),
    recentAlerts: this.alertHistory
      .filter(alert => !alert.acknowledged)
      .sort((a, b) => b.triggeredAt - a.triggeredAt)
      .slice(0, 5),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Method to update spending for a category
budgetSchema.methods.updateCategorySpending = function(category, amount) {
  const categoryBudget = this.categoryBudgets.find(cb => cb.category === category);
  if (categoryBudget) {
    categoryBudget.spent += amount;
    categoryBudget.remaining = Math.max(0, categoryBudget.budgetLimit - categoryBudget.spent);
    
    // Check if exceeded
    if (categoryBudget.spent > categoryBudget.budgetLimit) {
      categoryBudget.isExceeded = true;
      categoryBudget.exceededBy = categoryBudget.spent - categoryBudget.budgetLimit;
      if (!categoryBudget.exceededAt) {
        categoryBudget.exceededAt = new Date();
      }
    }
  }
  
  // Update total spending
  this.totalSpent += amount;
  this.totalRemaining = Math.max(0, this.totalBudgetLimit - this.totalSpent);
  
  return this.save();
};

// ✅ Pre-save middleware to calculate derived values
budgetSchema.pre('save', function(next) {
  // Calculate total spent from category budgets
  if (this.categoryBudgets && this.categoryBudgets.length > 0) {
    this.totalSpent = this.categoryBudgets.reduce((sum, cb) => sum + (cb.spent || 0), 0);
  }
  
  // Calculate total remaining
  this.totalRemaining = Math.max(0, this.totalBudgetLimit - this.totalSpent);
  
  // Update category remaining amounts
  this.categoryBudgets.forEach(cb => {
    if (cb.remaining === undefined || cb.remaining === null) {
      cb.remaining = cb.budgetLimit;
    } else {
      cb.remaining = Math.max(0, cb.budgetLimit - (cb.spent || 0));
    }
  });
  
  next();
});

// Method to check and create alerts
budgetSchema.methods.checkAndCreateAlerts = function() {
  const alerts = [];
  
  // Check overall budget
  const overallUtilization = this.utilizationPercentage;
  if (overallUtilization >= 100 && !this.alertHistory.some(a => a.type === 'exceeded' && !a.category)) {
    alerts.push({
      type: 'exceeded',
      message: `Total budget exceeded by ${this.currency}${this.totalSpent - this.totalBudgetLimit}`,
      triggeredAt: new Date()
    });
  } else if (overallUtilization >= this.alertThresholds.critical) {
    alerts.push({
      type: 'critical',
      message: `You've used ${overallUtilization}% of your total budget`,
      triggeredAt: new Date()
    });
  } else if (overallUtilization >= this.alertThresholds.warning) {
    alerts.push({
      type: 'warning',
      message: `You've used ${overallUtilization}% of your total budget`,
      triggeredAt: new Date()
    });
  }
  
  // Add new alerts to history
  if (alerts.length > 0) {
    this.alertHistory.push(...alerts);
  }
  
  return alerts;
};

module.exports = mongoose.model('Budget', budgetSchema);
