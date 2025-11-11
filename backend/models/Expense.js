const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const expenseSchema = new mongoose.Schema({
  // Basic Expense Information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
    max: [10000000, 'Amount cannot exceed 1 crore'] // ₹1 crore limit
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxLength: [200, 'Description cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Food & Dining', 'Transportation', 'Groceries', 'Rent & Utilities',
      'Shopping & Clothing', 'Entertainment', 'Healthcare', 'Education',
      'Investments', 'Gifts & Donations', 'Maintenance', 'Bills & Subscriptions',
      'Travel', 'Business', 'Others'
    ]
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },

  // Optional Fields
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Others'],
    default: 'Cash'
  },
  location: {
    type: String,
    trim: true,
    maxLength: [100, 'Location cannot exceed 100 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxLength: [500, 'Notes cannot exceed 500 characters']
  },

  // AI and Voice Features
  isAiCategorized: {
    type: Boolean,
    default: false
  },
  aiConfidence: {
    type: Number,
    min: 0,
    max: 1 // 0 to 1 scale
  },
  isVoiceAdded: {
    type: Boolean,
    default: false
  },
  originalVoiceText: String, // Original speech-to-text result

  // Recurring Expense Settings
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringType: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    required: function() { return this.isRecurring; }
  },
  recurringEndDate: Date,
  parentRecurringId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Expense'
  },

  // Metadata
  currency: {
    type: String,
    default: '₹'
  },
  tags: [String], // For future categorization enhancements
  
  // Tracking
  editHistory: [{
    editedAt: { type: Date, default: Date.now },
    editedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changes: mongoose.Schema.Types.Mixed
  }],

  // Soft Delete
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date
}, {
  timestamps: true,
  toJSON: {
  virtuals: true,
  transform: function (doc, ret) {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
  }
},
  toObject: { virtuals: true }
});

// Indexes for performance
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });
expenseSchema.index({ userId: 1, createdAt: -1 });
expenseSchema.index({ date: 1 });
expenseSchema.index({ isDeleted: 1 });

// Virtual for formatted amount
expenseSchema.virtual('formattedAmount').get(function() {
  return `${this.currency}${this.amount.toLocaleString('en-IN')}`;
});

// Virtual for month-year for grouping
expenseSchema.virtual('monthYear').get(function() {
  return this.date.toISOString().slice(0, 7); // Returns "2025-09"
});

// Soft delete middleware
expenseSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Update user's monthly expense count
expenseSchema.post('save', async function() {
  if (this.isNew) {
    await mongoose.model('User').findByIdAndUpdate(
      this.userId,
      { $inc: { monthlyExpenseCount: 1 } }
    );
  }
});

expenseSchema.plugin(mongoosePaginate); 
module.exports = mongoose.model('Expense', expenseSchema);
