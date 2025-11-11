const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  // Basic Group Information
  name: {
    type: String,
    required: [true, 'Group name is required'],
    trim: true,
    maxLength: [50, 'Group name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxLength: [200, 'Description cannot exceed 200 characters']
  },
  groupType: {
    type: String,
    required: [true, 'Group type is required'],
    enum: ['Trip', 'Event', 'Household', 'Friends', 'Others']
  },

  // Group Admin and Members
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Admin ID is required']
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    email: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: false
    },
    // ✅ NEW: Invitation fields
    invitationToken: String,
    invitedAt: Date,
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // Individual member permissions
    canAddExpenses: {
      type: Boolean,
      default: true
    },
    canViewAllExpenses: {
      type: Boolean,
      default: true
    },
    canSettleUp: {
      type: Boolean,
      default: true
    }
  }],

  // Group Settings
  currency: {
    type: String,
    default: '₹',
    enum: ['₹', '$', '€', '£']
  },
  defaultSplitType: {
    type: String,
    enum: ['equal', 'percentage', 'amount', 'shares'],
    default: 'equal'
  },

  // ✅ FIXED: Group Activity Tracking with better defaults
  totalExpenses: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    default: 0
  },
  lastActivityAt: {
    type: Date,
    default: Date.now
  },

  // Group Image and Customization
  groupImage: String,
  color: {
    type: String,
    default: '#10B981' // Emerald green
  },

  // Privacy and Status
  isPrivate: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Archive/Delete
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: Date,
  archivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
groupSchema.index({ adminId: 1 });
groupSchema.index({ 'members.userId': 1 });
groupSchema.index({ isActive: 1, isArchived: 1 });
groupSchema.index({ createdAt: -1 });

// ✅ FIXED: Virtual for member count
groupSchema.virtual('memberCount').get(function() {
  return this.members?.filter(member => member.isActive).length || 0;
});

// Virtual for checking if group is full
groupSchema.virtual('isFull').get(function() {
  return this.memberCount >= 10;
});

// Method to check if user is admin
groupSchema.methods.isAdmin = function(userId) {
  return this.adminId.toString() === userId.toString();
};

// ✅ FIXED: Method to check if user is member
groupSchema.methods.isMember = function(userId) {
  return this.members?.some(member => 
    member.userId && member.userId.toString() === userId.toString() && member.isActive
  ) || false;
};

// Method to get member by userId
groupSchema.methods.getMember = function(userId) {
  return this.members?.find(member => 
    member.userId && member.userId.toString() === userId.toString() && member.isActive
  );
};

// ✅ NEW: Method to update group totals
groupSchema.methods.updateTotals = async function() {
  const GroupExpense = mongoose.model('GroupExpense');
  const expenses = await GroupExpense.find({ groupId: this._id, isActive: true });
  
  this.totalExpenses = expenses.length;
  this.totalAmount = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  this.lastActivityAt = new Date();
  
  return this.save();
};

// Method to add member
groupSchema.methods.addMember = function(userData) {
  this.members.push({
    userId: userData.userId,
    email: userData.email,
    name: userData.name,
    joinedAt: new Date(),
    isActive: userData.isActive !== undefined ? userData.isActive : true
  });
  return this.save();
};

// Method to remove member
groupSchema.methods.removeMember = function(userId) {
  const memberIndex = this.members.findIndex(member => 
    member.userId && member.userId.toString() === userId.toString()
  );
  if (memberIndex > -1) {
    this.members[memberIndex].isActive = false;
  }
  return this.save();
};

// ✅ FIXED: Pre-find hook to exclude archived groups
groupSchema.pre(/^find/, function(next) {
  this.find({ isArchived: { $ne: true } });
  next();
});

// Post-save hook to update admin's group count
groupSchema.post('save', async function() {
  if (this.isNew) {
    try {
      await mongoose.model('User').findByIdAndUpdate(
        this.adminId,
        { $inc: { activeGroupCount: 1 } }
      );
    } catch (error) {
      console.error('Error updating user group count:', error);
    }
  }
});

module.exports = mongoose.model('Group', groupSchema);
