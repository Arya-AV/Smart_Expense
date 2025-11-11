const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    default: () => new mongoose.Types.ObjectId().toString()
  },
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  message: {  // ✅ FIXED: Use 'message' field consistently
    type: String,
    required: true
  },
  intent: {
    type: String,
    enum: ['query_expenses', 'add_expense', 'analytics', 'group_expenses', 'budget_inquiry', 'general'],
    default: 'general'
  },
  extractedData: {
    amount: Number,
    category: String,
    description: String,
    date: Date,
    paymentMethod: String,
    splitType: String,
    groupName: String
  },
  context: {
    expenseIds: [mongoose.Schema.Types.ObjectId],
    groupIds: [mongoose.Schema.Types.ObjectId],
    timeRange: String,
    filters: mongoose.Schema.Types.Mixed
  },
  metadata: {
    processingTime: Number,
    confidence: Number,
    errorMessage: String,
    aiModel: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
chatMessageSchema.index({ userId: 1, sessionId: 1, createdAt: -1 });
chatMessageSchema.index({ userId: 1, intent: 1 });
chatMessageSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
