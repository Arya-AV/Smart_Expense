// Application Constants for SmartExpense

// Expense Categories (Indian Context)
const ALLOWED_CATEGORIES = [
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
];

// Payment Methods (Indian Context)
const PAYMENT_METHODS = [
  'Cash',
  'Card',
  'UPI',
  'Net Banking',
  'Others'
];

// Group Types
const GROUP_TYPES = [
  'Trip',
  'Event',
  'Household',
  'Friends',
  'Others'
];

// Subscription Types
const SUBSCRIPTION_TYPES = [
  'free',
  'premium'
];

// Split Types for Group Expenses
const SPLIT_TYPES = [
  'equal',
  'percentage',
  'amount',
  'shares'
];

// Supported Languages
const LANGUAGES_SUPPORTED = [
  'en',  // English
  'hi',  // Hindi
  'pa'   // Punjabi
];

// Free Tier Limits
const FREE_TIER_LIMITS = {
  MONTHLY_EXPENSES: 100,
  ACTIVE_GROUPS: 2,
  MEMBERS_PER_GROUP: 10,
  EXPORT_PER_MONTH: 5
};

// Premium Features List (for UI display)
const PREMIUM_FEATURES = [
  'Unlimited expenses per month',
  'Unlimited active groups',
  'Bank API integration',
  'Receipt OCR scanning',
  'Advanced AI insights',
  'Priority customer support',
  'Unlimited data exports',
  'Advanced analytics dashboard',
  'Custom categories creation',
  'Multi-currency support'
];

// Budget Alert Thresholds
const BUDGET_THRESHOLDS = {
  WARNING: 80,    // 80%
  CRITICAL: 95,   // 95%
  EXCEEDED: 100   // 100%
};

// Currency Symbols
const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£'
};

// Date Formats
const DATE_FORMATS = {
  DISPLAY: 'DD/MM/YYYY',
  API: 'YYYY-MM-DD',
  MONTH_YEAR: 'YYYY-MM'
};

// API Response Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500
};

// Error Messages (Indian Context)
const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  PHONE_ALREADY_EXISTS: 'Phone number already registered',
  INVALID_PHONE: 'Please enter a valid Indian mobile number',
  EXPENSE_LIMIT_EXCEEDED: 'Monthly expense limit reached. Upgrade to premium for unlimited expenses.',
  GROUP_LIMIT_EXCEEDED: 'Active group limit reached. Upgrade to premium for unlimited groups.',
  INVALID_CATEGORY: 'Please select a valid expense category',
  INSUFFICIENT_PERMISSIONS: 'You don\'t have permission to perform this action',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  NETWORK_ERROR: 'Network connection error. Please check your internet.',
  VALIDATION_ERROR: 'Please check the form data and try again'
};

// Success Messages
const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Account created successfully! Welcome to SmartExpense.',
  LOGIN_SUCCESS: 'Welcome back to SmartExpense!',
  EXPENSE_ADDED: 'Expense added successfully',
  EXPENSE_UPDATED: 'Expense updated successfully',
  EXPENSE_DELETED: 'Expense deleted successfully',
  GROUP_CREATED: 'Group created successfully',
  GROUP_UPDATED: 'Group updated successfully',
  MEMBER_ADDED: 'Member added to group successfully',
  BUDGET_SET: 'Budget set successfully',
  BUDGET_UPDATED: 'Budget updated successfully',
  SETTLEMENT_COMPLETED: 'Settlement marked as completed',
  PASSWORD_RESET_SENT: 'Password reset link sent to your email',
  PASSWORD_CHANGED: 'Password changed successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  DATA_EXPORTED: 'Data exported successfully'
};

// Voice Input Patterns (for parsing speech)
const VOICE_PATTERNS = {
  AMOUNT_PATTERNS: [
    /(\d+(?:\.\d{2})?)\s*(?:rupees?|rs?\.?|₹)/i,
    /(?:rupees?|rs?\.?|₹)\s*(\d+(?:\.\d{2})?)/i,
    /(\d+(?:\.\d{2})?)/
  ],
  CATEGORY_KEYWORDS: {
    'Food & Dining': ['food', 'restaurant', 'meal', 'lunch', 'dinner', 'breakfast', 'snacks', 'cafe', 'eating'],
    'Transportation': ['taxi', 'uber', 'ola', 'bus', 'train', 'metro', 'auto', 'petrol', 'diesel', 'fuel'],
    'Groceries': ['grocery', 'vegetables', 'fruits', 'supermarket', 'market', 'shopping', 'big bazaar', 'reliance'],
    'Entertainment': ['movie', 'cinema', 'game', 'party', 'club', 'music', 'concert', 'sports'],
    'Healthcare': ['medicine', 'doctor', 'hospital', 'pharmacy', 'medical', 'health', 'treatment'],
    'Bills & Subscriptions': ['bill', 'electricity', 'water', 'gas', 'internet', 'mobile', 'subscription', 'recharge']
  }
};

// AI Categorization Prompts
const AI_PROMPTS = {
  CATEGORIZE_EXPENSE: (description) => `
    Categorize this Indian expense: "${description}"
    
    Available categories: ${ALLOWED_CATEGORIES.join(', ')}
    
    Consider these Indian context clues:
    - Food places: Zomato, Swiggy, restaurants, dhabas
    - Transportation: Ola, Uber, auto, metro, bus, train
    - Shopping: Amazon, Flipkart, malls, markets
    - Bills: electricity, mobile recharge, DTH, broadband
    
    Return only the most appropriate category name from the list above.
  `,
  
  EXPENSE_INSIGHTS: (expenseData) => `
    Analyze these Indian expense patterns and provide 2-3 short insights:
    ${JSON.stringify(expenseData)}
    
    Focus on:
    - Spending trends
    - Budget alerts
    - Saving suggestions
    
    Keep insights practical and in Indian context (₹ amounts).
  `
};

module.exports = {
  ALLOWED_CATEGORIES,
  PAYMENT_METHODS,
  GROUP_TYPES,
  SUBSCRIPTION_TYPES,
  SPLIT_TYPES,
  LANGUAGES_SUPPORTED,
  FREE_TIER_LIMITS,
  PREMIUM_FEATURES,
  BUDGET_THRESHOLDS,
  CURRENCY_SYMBOLS,
  DATE_FORMATS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VOICE_PATTERNS,
  AI_PROMPTS
};
