const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema({
  // Basic Information
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: [true, 'Group ID is required']
  },
  
  // Settlement Details
  payer: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: String,
    email: String
  },
  payee: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: String,
    email: String
  },
  
  // Amount Information
  amount: {
    type: Number,
    required: [true, 'Settlement amount is required'],
    min: [0.01, 'Amount must be greater than 0']
  },
  currency: {
    type: String,
    default: '₹'
  },
  
  // Settlement Status
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  },
  
  // Settlement Method
  settlementMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Others'],
    required: function() { return this.status === 'completed'; }
  },
  
  // Transaction Details (for completed settlements)
  transactionId: String,
  transactionDate: Date,
  transactionNotes: String,
  
  // Related Expenses
  relatedExpenses: [{
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupExpense'
    },
    expenseAmount: Number,
    settledAmount: Number,
    description: String
  }],
  
  // Settlement History
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: String
  }],
  
  // Confirmation
  payerConfirmation: {
    isConfirmed: { type: Boolean, default: false },
    confirmedAt: Date,
    notes: String
  },
  payeeConfirmation: {
    isConfirmed: { type: Boolean, default: false },
    confirmedAt: Date,
    notes: String
  },
  
  // Auto-calculated from group expenses
  calculatedAt: {
    type: Date,
    default: Date.now
  },
  lastRecalculatedAt: Date,
  
  // Settlement Categories (for organization)
  category: {
    type: String,
    enum: ['direct', 'simplified', 'manual'],
    default: 'direct'
    // direct: Direct settlement between two users
    // simplified: Part of simplified debt settlement
    // manual: Manually created settlement
  },
  
  // Notes and Description
  description: String,
  notes: {
    type: String,
    maxLength: [300, 'Notes cannot exceed 300 characters']
  },
  
  // Reminder Settings
  reminderSent: { type: Boolean, default: false },
  lastReminderSent: Date,
  reminderCount: { type: Number, default: 0 },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: { type: Boolean, default: true },
  
  // Cancellation
  cancelledAt: Date,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellationReason: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
settlementSchema.index({ groupId: 1, status: 1 });
settlementSchema.index({ 'payer.userId': 1 });
settlementSchema.index({ 'payee.userId': 1 });
settlementSchema.index({ status: 1, createdAt: -1 });
settlementSchema.index({ isActive: 1 });

// Virtual for formatted amount
settlementSchema.virtual('formattedAmount').get(function() {
  return `${this.currency}${this.amount.toLocaleString('en-IN')}`;
});

// Virtual for checking if both parties confirmed
settlementSchema.virtual('isBothConfirmed').get(function() {
  return this.payerConfirmation.isConfirmed && this.payeeConfirmation.isConfirmed;
});

// Virtual for settlement age (days since created)
settlementSchema.virtual('ageInDays').get(function() {
  return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Method to mark settlement as completed
settlementSchema.methods.markAsCompleted = function(completionData, userId) {
  this.status = 'completed';
  this.settlementMethod = completionData.method;
  this.transactionId = completionData.transactionId;
  this.transactionDate = completionData.date || new Date();
  this.transactionNotes = completionData.notes;
  
  // Add to status history
  this.statusHistory.push({
    status: 'completed',
    changedBy: userId,
    notes: `Settlement marked as completed via ${completionData.method}`
  });
  
  return this.save();
};

// Method to cancel settlement
settlementSchema.methods.cancel = function(reason, userId) {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancelledBy = userId;
  this.cancellationReason = reason;
  
  // Add to status history
  this.statusHistory.push({
    status: 'cancelled',
    changedBy: userId,
    notes: reason
  });
  
  return this.save();
};

// Method to confirm settlement (by payer or payee)
settlementSchema.methods.confirmSettlement = function(userId, notes) {
  if (this.payer.userId.toString() === userId.toString()) {
    this.payerConfirmation.isConfirmed = true;
    this.payerConfirmation.confirmedAt = new Date();
    this.payerConfirmation.notes = notes;
  } else if (this.payee.userId.toString() === userId.toString()) {
    this.payeeConfirmation.isConfirmed = true;
    this.payeeConfirmation.confirmedAt = new Date();
    this.payeeConfirmation.notes = notes;
  }
  
  // If both confirmed and status is pending, mark as completed
  if (this.isBothConfirmed && this.status === 'pending') {
    this.status = 'completed';
    this.transactionDate = new Date();
    this.statusHistory.push({
      status: 'completed',
      changedBy: userId,
      notes: 'Both parties confirmed settlement'
    });
  }
  
  return this.save();
};

// Method to send reminder
settlementSchema.methods.sendReminder = function() {
  this.reminderSent = true;
  this.lastReminderSent = new Date();
  this.reminderCount += 1;
  return this.save();
};

// Static method to calculate settlements for a group
settlementSchema.statics.calculateGroupSettlements = async function(groupId) {
  const GroupExpense = mongoose.model('GroupExpense');
  
  // Get all unsettled expenses for the group
  const expenses = await GroupExpense.find({
    groupId: groupId,
    isFullySettled: false
  }).populate('splitDetails.userId', 'name email');
  
  // Calculate net balances between all users
  const balances = new Map();
  
  expenses.forEach(expense => {
    const payerId = expense.paidBy.userId.toString();
    
    expense.splitDetails.forEach(split => {
      if (!split.isPaid) {
        const owerId = split.userId.toString();
        if (payerId !== owerId) {
          const key = `${payerId}-${owerId}`;
          const reverseKey = `${owerId}-${payerId}`;
          
          if (balances.has(reverseKey)) {
            balances.set(reverseKey, balances.get(reverseKey) - split.owedAmount);
          } else {
            balances.set(key, (balances.get(key) || 0) + split.owedAmount);
          }
        }
      }
    });
  });
  
  // Create settlement records for positive balances
  const settlements = [];
  for (const [key, amount] of balances.entries()) {
    if (amount > 0.01) { // Only create settlement if amount is significant
      const [payeeId, payerId] = key.split('-');
      settlements.push({
        groupId: groupId,
        payer: { userId: payerId },
        payee: { userId: payeeId },
        amount: Math.round(amount * 100) / 100, // Round to 2 decimal places
        category: 'simplified'
      });
    }
  }
  
  return settlements;
};

// Pre-save middleware to add initial status history
settlementSchema.pre('save', function(next) {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({
      status: this.status,
      changedBy: this.createdBy,
      notes: 'Settlement created'
    });
  }
  next();
});

// Pre-find middleware to exclude inactive settlements
settlementSchema.pre(/^find/, function(next) {
  this.find({ isActive: { $ne: false } });
  next();
});

module.exports = mongoose.model('Settlement', settlementSchema);
