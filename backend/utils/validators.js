const Joi = require('joi');
const {
  ALLOWED_CATEGORIES,
  PAYMENT_METHODS,
  GROUP_TYPES,
  SPLIT_TYPES,
  LANGUAGES_SUPPORTED
} = require('./constants');

// User Registration Validation Schema
const registerSchema = Joi.object({
  fullName: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.min': 'Full name must be at least 2 characters',
      'string.max': 'Full name cannot exceed 50 characters',
      'string.pattern.base': 'Full name can only contain letters and spaces',
      'any.required': 'Full name is required'
    }),

  email: Joi.string()
    .email({ tlds: { allow: false } })
    .lowercase()
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required'
    }),

  password: Joi.string()
    .min(6)
    .max(128)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required'
    }),

  phoneNumber: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9',
      'any.required': 'Phone number is required'
    }),

  selectedCategories: Joi.array()
    .items(Joi.string().valid(
      'Food & Dining',
      'Transportation', 
      'Groceries',
      'Rent & Utilities',
      'Shopping & Clothing',
      'Entertainment',
      'Healthcare',
      'Education',
      'Investments',
      'Gifts & Donations',
      'Maintenance',
      'Bills & Subscriptions',
      'Travel',
      'Business',
      'Others'
    ))
    .min(1)
    .max(15)
    .required()
    .messages({
      'array.base': 'Selected categories must be an array',
      'array.min': 'Please select at least 1 category',
      'array.max': 'You can select maximum 15 categories',
      'any.required': 'Category selection is required'
    }),

  language: Joi.string()
    .valid('en', 'hi', 'pa')
    .default('en')
});


// User Login Validation Schema
const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required'
    }),

  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required'
    }),

  rememberMe: Joi.boolean().default(false)
});

// Password Reset Request Schema
const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required'
    })
});

// Password Reset Schema
const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string()
    .min(6)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters',
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    })
});

// Expense Creation/Update Validation Schema
const expenseSchema = Joi.object({
  amount: Joi.number()
    .positive()
    .precision(2)
    .max(10000000)
    .required()
    .messages({
      'number.positive': 'Amount must be greater than 0',
      'number.precision': 'Amount can have maximum 2 decimal places',
      'number.max': 'Amount cannot exceed ₹1 crore',
      'any.required': 'Amount is required'
    }),

  date: Joi.date()
    .max('now')
    .required()
    .messages({
      'date.max': 'Date cannot be in the future',
      'any.required': 'Date is required'
    }),

  category: Joi.string()
    .valid(...ALLOWED_CATEGORIES)
    .required()
    .messages({
      'any.only': 'Please select a valid category',
      'any.required': 'Category is required'
    }),

  description: Joi.string()
    .min(1)
    .max(200)
    .trim()
    .required()
    .messages({
      'string.min': 'Description cannot be empty',
      'string.max': 'Description cannot exceed 200 characters',
      'any.required': 'Description is required'
    }),

  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .default('Cash'),

  location: Joi.string()
    .max(100)
    .trim()
    .allow('', null),

  notes: Joi.string()
    .max(500)
    .trim()
    .allow('', null),

  isRecurring: Joi.boolean().default(false),

  recurringType: Joi.string()
    .valid('daily', 'weekly', 'monthly', 'yearly')
    .when('isRecurring', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.forbidden()
    }),

  recurringEndDate: Joi.date()
    .greater('now')
    .allow(null)
    .when('isRecurring', {
      is: true,
      then: Joi.optional(),
      otherwise: Joi.forbidden()
    })
});

// Group Creation Validation Schema
// In utils/validators.js - Update group schema
const groupSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(50)
    .trim()
    .required()
    .messages({
      'string.min': 'Group name must be at least 3 characters',
      'string.max': 'Group name cannot exceed 50 characters',
      'any.required': 'Group name is required'
    }),

  description: Joi.string()
    .max(200)
    .trim()
    .allow('', null),

  groupType: Joi.string()
    .valid('Trip', 'Event', 'Household', 'Friends', 'Others')
    .required()
    .messages({
      'any.only': 'Please select a valid group type',
      'any.required': 'Group type is required'
    }),

  // ✅ FIXED: Accept both email strings and objects
  members: Joi.array()
    .items(
      Joi.alternatives().try(
        Joi.string().email(), // Accept email strings
        Joi.object({
          email: Joi.string().email().required(),
          name: Joi.string().min(2).max(50).required()
        })
      )
    )
    .min(1)
    .max(9)
    .required()
    .messages({
      'array.min': 'At least one member is required',
      'array.max': 'Maximum 9 members can be added',
      'any.required': 'Members list is required'
    })
});

// ✅ FIXED: Update group expense schema
const groupExpenseSchema = Joi.object({
  amount: Joi.number()
    .positive()
    .precision(2)
    .max(10000000)
    .required()
    .messages({
      'number.positive': 'Amount must be greater than 0',
      'any.required': 'Amount is required'
    }),

  description: Joi.string()
    .min(1)
    .max(200)
    .trim()
    .required(),

  category: Joi.string()
    .valid(
      'Food & Dining', 'Transportation', 'Groceries', 'Rent & Utilities',
      'Shopping & Clothing', 'Entertainment', 'Healthcare', 'Education',
      'Accommodation', 'Activities', 'Others'
    )
    .required(),

  date: Joi.date()
    .max('now')
    .required(),

  paidBy: Joi.alternatives().try(
    Joi.string().pattern(/^[0-9a-fA-F]{24}$/), // Just user ID
    Joi.object({
      userId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
      name: Joi.string().required(),
      email: Joi.string().email().required()
    })
  ).required(),

  splitType: Joi.string()
    .valid('equal', 'percentage', 'amount', 'shares')
    .required(),

  splitDetails: Joi.array()
    .items(Joi.object({
      userId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
      name: Joi.string().required(),
      email: Joi.string().email().required(),
      owedAmount: Joi.number().positive().required(),
      amount: Joi.number().positive().optional(),
      percentage: Joi.number().min(0).max(100).optional(),
      shares: Joi.number().integer().positive().optional(),
      isPaid: Joi.boolean().default(false)
    }))
    .min(1)
    .required(),

  paymentMethod: Joi.string()
    .valid('Cash', 'Card', 'UPI', 'Net Banking', 'Others')
    .default('UPI'),

  notes: Joi.string().max(500).allow('', null),
  currency: Joi.string().default('₹')
});

// Budget Creation/Update Schema
const budgetSchema = Joi.object({
  budgetType: Joi.string()
    .valid('monthly', 'weekly', 'daily', 'yearly')
    .required(),

  month: Joi.number()
    .integer()
    .min(1)
    .max(12)
    .when('budgetType', {
      is: Joi.valid('monthly', 'yearly'),
      then: Joi.required(),
      otherwise: Joi.forbidden()
    }),

  year: Joi.number()
    .integer()
    .min(2020)
    .max(2050)
    .when('budgetType', {
      is: Joi.valid('monthly', 'yearly'),
      then: Joi.required(),
      otherwise: Joi.forbidden()
    }),

  week: Joi.number()
    .integer()
    .min(1)
    .max(53)
    .when('budgetType', {
      is: 'weekly',
      then: Joi.required(),
      otherwise: Joi.forbidden()
    }),

  date: Joi.date()
    .when('budgetType', {
      is: 'daily',
      then: Joi.required(),
      otherwise: Joi.forbidden()
    }),

  categoryBudgets: Joi.array()
    .items(Joi.object({
      category: Joi.string().valid(...ALLOWED_CATEGORIES).required(),
      budgetLimit: Joi.number().positive().precision(2).required(),
      warningThreshold: Joi.number().min(50).max(100).default(80)
    }))
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one category budget is required'
    }),

  totalBudgetLimit: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      'number.positive': 'Total budget must be greater than 0',
      'any.required': 'Total budget limit is required'
    }),

  enableRollover: Joi.boolean().default(false),
  enableAlerts: Joi.boolean().default(true),
  
  savingsGoal: Joi.object({
    targetAmount: Joi.number().positive().precision(2),
    goalDeadline: Joi.date().greater('now'),
    description: Joi.string().max(200).allow('', null)
  }).optional(),

  notes: Joi.string().max(500).allow('', null)
});

// Profile Update Schema
const profileUpdateSchema = Joi.object({
  fullName: Joi.string().min(2).max(50).pattern(/^[a-zA-Z\s]+$/),
  phoneNumber: Joi.string().pattern(/^[6-9]\d{9}$/),
  selectedCategories: Joi.array().items(Joi.string().valid(...ALLOWED_CATEGORIES)).min(3).max(15),
  language: Joi.string().valid(...LANGUAGES_SUPPORTED),
  timezone: Joi.string().default('Asia/Kolkata'),
  emailNotifications: Joi.object({
    budgetAlerts: Joi.boolean(),
    weeklyReports: Joi.boolean(),
    groupActivity: Joi.boolean(),
    securityAlerts: Joi.boolean()
  })
});

// Settlement Schema
const settlementSchema = Joi.object({
  groupId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
  payeeId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
  amount: Joi.number().positive().precision(2).required(),
  description: Joi.string().max(200).allow('', null),
  notes: Joi.string().max(300).allow('', null)
});

// Voice Input Schema
const voiceInputSchema = Joi.object({
  audioData: Joi.string().base64().required(),
  duration: Joi.number().positive().max(60).required(), // Max 60 seconds
  mimeType: Joi.string().valid('audio/webm', 'audio/mp4', 'audio/wav').required()
});

// Export Request Schema
const exportSchema = Joi.object({
  format: Joi.string().valid('pdf', 'csv').required(),
  dateRange: Joi.object({
    startDate: Joi.date().required(),
    endDate: Joi.date().greater(Joi.ref('startDate')).required()
  }).required(),
  categories: Joi.array().items(Joi.string().valid(...ALLOWED_CATEGORIES)).optional(),
  includeGroups: Joi.boolean().default(false)
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  expenseSchema,
  groupSchema,
  groupExpenseSchema,
  budgetSchema,
  profileUpdateSchema,
  settlementSchema,
  voiceInputSchema,
  exportSchema
};
