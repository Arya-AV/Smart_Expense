// App Constants
export const APP_NAME = 'SmartExpense'
export const APP_DESCRIPTION = 'AI-Powered Expense Tracker for Indians'

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Expense Categories (matching backend)
export const EXPENSE_CATEGORIES = [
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
]

// Payment Methods
export const PAYMENT_METHODS = [
  'Cash',
  'Card',
  'UPI',
  'Net Banking',
  'Others'
]

// Group Types
export const GROUP_TYPES = [
  'Trip',
  'Event',
  'Household',
  'Friends',
  'Others'
]

// Currency
export const CURRENCY_SYMBOL = '₹'
export const CURRENCY_CODE = 'INR'

// Theme Colors
export const THEME_COLORS = {
  primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#22c55e',
    600: '#16a34a',
    900: '#14532d',
  },
  secondary: {
    50: '#eff6ff',
    100: '#dbeafe',
    500: '#3b82f6',
    600: '#2563eb',
    900: '#1e3a8a',
  },
  accent: {
    50: '#faf5ff',
    100: '#f3e8ff',
    500: '#a855f7',
    600: '#9333ea',
    900: '#581c87',
  }
}

// Animation Durations
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500
}

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'smartexpense_token',
  THEME: 'smartexpense_theme',
  USER_PREFERENCES: 'smartexpense_preferences'
}

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  EXPENSES: '/expenses',
  ADD_EXPENSE: '/expenses/add',
  GROUPS: '/groups',
  BUDGET: '/budget',
  ANALYTICS: '/analytics',
  PROFILE: '/profile'
}

// Voice Recognition
export const VOICE_CONFIG = {
  language: 'en-IN',
  continuous: false,
  interimResults: false,
  maxAlternatives: 1
}

// Chart Colors
export const CHART_COLORS = [
  '#22c55e', // Green
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316', // Orange
  '#ec4899', // Pink
  '#6b7280'  // Gray
]

// Free Tier Limits
export const FREE_TIER_LIMITS = {
  MONTHLY_EXPENSES: 100,
  ACTIVE_GROUPS: 2,
  EXPORTS_PER_MONTH: 5
}

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Please login to continue.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  VOICE_NOT_SUPPORTED: 'Voice recognition is not supported in your browser.',
  LOCATION_DENIED: 'Location access denied.'
}

// Success Messages
export const SUCCESS_MESSAGES = {
  EXPENSE_ADDED: 'Expense added successfully!',
  EXPENSE_UPDATED: 'Expense updated successfully!',
  EXPENSE_DELETED: 'Expense deleted successfully!',
  BUDGET_SET: 'Budget set successfully!',
  GROUP_CREATED: 'Group created successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!'
}
