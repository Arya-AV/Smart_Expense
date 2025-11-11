const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxLength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minLength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number']
  },

  // User Preferences
  selectedCategories: [{
    type: String,
    enum: [
      'Food & Dining', 'Transportation', 'Groceries', 'Rent & Utilities',
      'Shopping & Clothing', 'Entertainment', 'Healthcare', 'Education',
      'Investments', 'Gifts & Donations', 'Maintenance', 'Bills & Subscriptions',
      'Travel', 'Business', 'Others'
    ]
  }],
  
  defaultCurrency: {
    type: String,
    default: '₹',
    enum: ['₹', '$', '€', '£']
  },

  // Account Settings
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  
  passwordResetToken: String,
  passwordResetExpires: Date,
  
  // Subscription Info (for premium features display)
  subscriptionType: {
    type: String,
    enum: ['free', 'premium'],
    default: 'free'
  },
  subscriptionExpires: Date,

  // Usage Tracking (for free tier limits)
  monthlyExpenseCount: {
    type: Number,
    default: 0
  },
  activeGroupCount: {
    type: Number,
    default: 0
  },
  currentMonthYear: {
    type: String, // Format: "2025-09"
    default: () => new Date().toISOString().slice(0, 7)
  },

  // AI Learning Data
  categoryLearningData: [{
    description: String,
    category: String,
    confidence: Number,
    createdAt: { type: Date, default: Date.now }
  }],

  // Profile Settings
  profilePicture: String,
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'pa'] // English, Hindi, Punjabi
  },

  // Notification Preferences
  emailNotifications: {
    budgetAlerts: { type: Boolean, default: true },
    weeklyReports: { type: Boolean, default: true },
    groupActivity: { type: Boolean, default: true },
    securityAlerts: { type: Boolean, default: true }
  },

  // Last Activity
  lastLoginAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ phoneNumber: 1 });
userSchema.index({ currentMonthYear: 1 });

// Virtual for checking if user is premium
userSchema.virtual('isPremium').get(function() {
  return this.subscriptionType === 'premium' && 
         this.subscriptionExpires && 
         this.subscriptionExpires > new Date();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Reset monthly expense count if new month
userSchema.pre('save', function(next) {
  const currentMonthYear = new Date().toISOString().slice(0, 7);
  if (this.currentMonthYear !== currentMonthYear) {
    this.monthlyExpenseCount = 0;
    this.currentMonthYear = currentMonthYear;
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if user can add more expenses (free tier limit)
userSchema.methods.canAddExpense = function() {
  if (this.isPremium) return true;
  return this.monthlyExpenseCount < 100; // Free tier limit
};

// Check if user can create more groups (free tier limit)
userSchema.methods.canCreateGroup = function() {
  if (this.isPremium) return true;
  return this.activeGroupCount < 2; // Free tier limit
};

module.exports = mongoose.model('User', userSchema);
