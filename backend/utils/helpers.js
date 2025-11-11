const { CURRENCY_SYMBOLS, DATE_FORMATS } = require('./constants');

/**
 * Format currency amount in Indian style
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency symbol (default: ₹)
 * @returns {string} Formatted currency string
 */
const formatCurrency = (amount, currency = CURRENCY_SYMBOLS.INR) => {
  if (!amount || isNaN(amount)) return `${currency}0`;
  return `${currency}${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

/**
 * Format amount for display (no currency symbol)
 * @param {number} amount - Amount to format
 * @returns {string} Formatted amount
 */
const formatAmount = (amount) => {
  if (!amount || isNaN(amount)) return '0.00';
  return Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/**
 * Get current month-year in YYYY-MM format
 * @returns {string} Current month-year
 */
const getCurrentMonthYear = () => {
  return new Date().toISOString().slice(0, 7);
};

/**
 * Format date for display (DD/MM/YYYY)
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Format date for API (YYYY-MM-DD)
 * @param {Date|string} date - Date to format
 * @returns {string} API formatted date
 */
const formatDateForAPI = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
};

/**
 * Get date range for current month
 * @returns {object} Start and end dates of current month
 */
const getCurrentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { start, end };
};

/**
 * Get date range for current week
 * @returns {object} Start and end dates of current week
 */
const getCurrentWeekRange = () => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - dayOfWeek);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate Indian phone number (10 digits starting with 6-9)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Is valid phone number
 */
const isValidPhoneNumber = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

/**
 * Generate random string for tokens
 * @param {number} length - Length of random string
 * @returns {string} Random string
 */
const generateRandomString = (length = 10) => {
  return Math.random().toString(36).substring(2, length + 2);
};

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 * @returns {number} Percentage (rounded to 2 decimals)
 */
const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100 * 100) / 100;
};

/**
 * Calculate total amount from split details
 * @param {Array} splitDetails - Array of split detail objects
 * @param {string} type - Split type (equal, percentage, amount, shares)
 * @returns {number} Total calculated amount
 */
const calculateTotalSplit = (splitDetails, type) => {
  if (!splitDetails || splitDetails.length === 0) return 0;
  
  switch(type) {
    case 'equal':
      return splitDetails.reduce((total, split) => total + (split.owedAmount || 0), 0);
    case 'percentage':
      return splitDetails.reduce((total, split) => total + (split.percentage || 0), 0);
    case 'amount':
      return splitDetails.reduce((total, split) => total + (split.amount || 0), 0);
    case 'shares':
      return splitDetails.reduce((total, split) => total + (split.shares || 0), 0);
    default:
      return 0;
  }
};

/**
 * Capitalize first letter of each word
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\b\w/g, l => l.toUpperCase());
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
const truncateText = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get time ago string (e.g., "2 hours ago")
 * @param {Date|string} date - Date to compare
 * @returns {string} Time ago string
 */
const getTimeAgo = (date) => {
  if (!date) return '';
  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 30) return `${diffDays} days ago`;
  
  return formatDate(date);
};

/**
 * Deep clone an object
 * @param {object} obj - Object to clone
 * @returns {object} Cloned object
 */
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Remove empty fields from object
 * @param {object} obj - Object to clean
 * @returns {object} Cleaned object
 */
const removeEmptyFields = (obj) => {
  const cleaned = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== null && obj[key] !== undefined && obj[key] !== '') {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
};

/**
 * Parse voice input to extract amount and category clues
 * @param {string} voiceText - Speech-to-text result
 * @returns {object} Parsed data with amount and potential category
 */
const parseVoiceInput = (voiceText) => {
  if (!voiceText) return { amount: null, categoryClues: [] };
  
  const text = voiceText.toLowerCase();
  const result = { amount: null, categoryClues: [] };
  
  // Extract amount using various patterns
  const amountPatterns = [
    /(\d+(?:\.\d{2})?)\s*(?:rupees?|rs?\.?|₹)/i,
    /(?:rupees?|rs?\.?|₹)\s*(\d+(?:\.\d{2})?)/i,
    /(\d+(?:\.\d{2})?)/
  ];
  
  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.amount = parseFloat(match[1]);
      break;
    }
  }
  
  // Extract category clues
  const categoryKeywords = {
    'Food & Dining': ['food', 'restaurant', 'meal', 'lunch', 'dinner', 'breakfast', 'snacks', 'cafe'],
    'Transportation': ['taxi', 'uber', 'ola', 'bus', 'train', 'metro', 'auto', 'petrol', 'fuel'],
    'Groceries': ['grocery', 'vegetables', 'fruits', 'supermarket', 'market', 'big bazaar'],
    'Entertainment': ['movie', 'cinema', 'game', 'party', 'club', 'music', 'concert'],
    'Healthcare': ['medicine', 'doctor', 'hospital', 'pharmacy', 'medical', 'health'],
    'Bills & Subscriptions': ['bill', 'electricity', 'water', 'internet', 'mobile', 'recharge']
  };
  
  Object.entries(categoryKeywords).forEach(([category, keywords]) => {
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        result.categoryClues.push(category);
      }
    });
  });
  
  // Remove duplicates
  result.categoryClues = [...new Set(result.categoryClues)];
  
  return result;
};

/**
 * Generate expense summary from expense array
 * @param {Array} expenses - Array of expense objects
 * @returns {object} Summary with totals and breakdowns
 */
const generateExpenseSummary = (expenses) => {
  if (!expenses || expenses.length === 0) {
    return {
      totalAmount: 0,
      totalTransactions: 0,
      categoryBreakdown: {},
      averageAmount: 0,
      highestExpense: null,
      lowestExpense: null
    };
  }
  
  const summary = {
    totalAmount: 0,
    totalTransactions: expenses.length,
    categoryBreakdown: {},
    averageAmount: 0,
    highestExpense: null,
    lowestExpense: null
  };
  
  let highest = expenses[0];
  let lowest = expenses[0];
  
  expenses.forEach(expense => {
    // Total amount
    summary.totalAmount += expense.amount;
    
    // Category breakdown
    if (!summary.categoryBreakdown[expense.category]) {
      summary.categoryBreakdown[expense.category] = {
        amount: 0,
        count: 0
      };
    }
    summary.categoryBreakdown[expense.category].amount += expense.amount;
    summary.categoryBreakdown[expense.category].count += 1;
    
    // Highest/Lowest expense
    if (expense.amount > highest.amount) highest = expense;
    if (expense.amount < lowest.amount) lowest = expense;
  });
  
  summary.averageAmount = summary.totalAmount / summary.totalTransactions;
  summary.highestExpense = highest;
  summary.lowestExpense = lowest;
  
  return summary;
};

module.exports = {
  formatCurrency,
  formatAmount,
  formatDate,
  formatDateForAPI,
  getCurrentMonthYear,
  getCurrentMonthRange,
  getCurrentWeekRange,
  isValidEmail,
  isValidPhoneNumber,
  generateRandomString,
  calculatePercentage,
  calculateTotalSplit,
  capitalizeWords,
  truncateText,
  getTimeAgo,
  deepClone,
  removeEmptyFields,
  parseVoiceInput,
  generateExpenseSummary
};
