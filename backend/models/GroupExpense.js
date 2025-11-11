const mongoose = require('mongoose');

const groupExpenseSchema = new mongoose.Schema({
  // Basic Information
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: [true, 'Group ID is required']
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  
  // Expense Details
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
    max: [10000000, 'Amount cannot exceed 1 crore']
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
      'Accommodation', 'Travel','Activities', 'Others'
    ]
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },

  // Payment Information
  paidBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: String,
    email: String
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Others'],
    default: 'Cash'
  },

  // Splitting Configuration
  splitType: {
    type: String,
    required: [true, 'Split type is required'],
    enum: ['equal', 'percentage', 'amount', 'shares']
  },
  splitDetails: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: String,
    email: String,
    // For different split types
    amount: Number,        // Fixed amount split
    percentage: Number,    // Percentage split (0-100)
    shares: Number,        // Share-based split
    owedAmount: {          // Calculated amount this person owes
      type: Number,
      required: true
    },
    isPaid: {              // Whether this person has paid their share
      type: Boolean,
      default: false
    },
    paidAt: Date,
    paidAmount: Number
  }],

  // Validation for split details
  splitValidation: {
    totalPercentage: Number,    // Should be 100 for percentage splits
    totalAmount: Number,        // Should equal expense amount for amount splits
    totalShares: Number         // Total shares for share-based splits
  },

  // Additional Information
  location: String,
  notes: {
    type: String,
    maxLength: [500, 'Notes cannot exceed 500 characters']
  },
  tags: [String],

  // Settlement Tracking
  isFullySettled: {
    type: Boolean,
    default: false
  },
  settledAt: Date,
  
  // File Attachments (for premium users - just schema)
  receipts: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    uploadedAt: { type: Date, default: Date.now }
  }],

  // Edit History
  editHistory: [{
    editedAt: { type: Date, default: Date.now },
    editedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changes: mongoose.Schema.Types.Mixed
  }],

  // Currency
  currency: {
    type: String,
    default: '₹'
  },

  // Status
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
groupExpenseSchema.index({ groupId: 1, createdAt: -1 });
groupExpenseSchema.index({ 'paidBy.userId': 1 });
groupExpenseSchema.index({ 'splitDetails.userId': 1 });
groupExpenseSchema.index({ date: -1 });
groupExpenseSchema.index({ isActive: 1 });

// Virtual for formatted amount
groupExpenseSchema.virtual('formattedAmount').get(function() {
  return `${this.currency}${this.amount.toLocaleString('en-IN')}`;
});

// Method to calculate split amounts based on type
groupExpenseSchema.methods.calculateSplitAmounts = function() {
  const totalAmount = this.amount;
  
  switch (this.splitType) {
    case 'equal':
      const equalAmount = totalAmount / this.splitDetails.length;
      this.splitDetails.forEach(split => {
        split.owedAmount = parseFloat(equalAmount.toFixed(2));
      });
      break;
      
    case 'percentage':
      this.splitDetails.forEach(split => {
        split.owedAmount = parseFloat(((totalAmount * split.percentage) / 100).toFixed(2));
      });
      break;
      
    case 'amount':
      // amounts are directly specified in splitDetails
      break;
      
    case 'shares':
      const totalShares = this.splitDetails.reduce((sum, split) => sum + split.shares, 0);
      this.splitDetails.forEach(split => {
        split.owedAmount = parseFloat(((totalAmount * split.shares) / totalShares).toFixed(2));
      });
      break;
  }
  
  return this.splitDetails;
};

// Method to validate split configuration
groupExpenseSchema.methods.validateSplit = function() {
  const totalAmount = this.amount;
  let isValid = true;
  let errorMessage = '';

  switch (this.splitType) {
    case 'percentage':
      const totalPercentage = this.splitDetails.reduce((sum, split) => sum + (split.percentage || 0), 0);
      if (Math.abs(totalPercentage - 100) > 0.01) {
        isValid = false;
        errorMessage = 'Total percentage must equal 100%';
      }
      this.splitValidation.totalPercentage = totalPercentage;
      break;
      
    case 'amount':
      const totalSplitAmount = this.splitDetails.reduce((sum, split) => sum + (split.amount || 0), 0);
      if (Math.abs(totalSplitAmount - totalAmount) > 0.01) {
        isValid = false;
        errorMessage = 'Total split amount must equal expense amount';
      }
      this.splitValidation.totalAmount = totalSplitAmount;
      break;
      
    case 'shares':
      const totalShares = this.splitDetails.reduce((sum, split) => sum + (split.shares || 0), 0);
      if (totalShares <= 0) {
        isValid = false;
        errorMessage = 'Total shares must be greater than 0';
      }
      this.splitValidation.totalShares = totalShares;
      break;
  }

  return { isValid, errorMessage };
};

// Method to check if expense is fully settled
groupExpenseSchema.methods.checkSettlement = function() {
  const allPaid = this.splitDetails.every(split => split.isPaid);
  this.isFullySettled = allPaid;
  if (allPaid && !this.settledAt) {
    this.settledAt = new Date();
  }
  return allPaid;
};

// Pre-save middleware to calculate amounts and validate
groupExpenseSchema.pre('save', function(next) {
  if (this.isModified('splitDetails') || this.isModified('amount') || this.isModified('splitType')) {
    const validation = this.validateSplit();
    if (!validation.isValid) {
      return next(new Error(validation.errorMessage));
    }
    this.calculateSplitAmounts();
    this.checkSettlement();
  }
  next();
});

// Update group's expense statistics
groupExpenseSchema.post('save', async function() {
  if (this.isNew) {
    await mongoose.model('Group').findByIdAndUpdate(
      this.groupId,
      { 
        $inc: { 
          totalExpenses: 1,
          totalAmount: this.amount 
        },
        lastActivityAt: new Date()
      }
    );
  }
});

module.exports = mongoose.model('GroupExpense', groupExpenseSchema);
