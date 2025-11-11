const { calculateTotalSplit } = require('../utils/helpers');

/**
 * Calculate split amounts for group expenses
 * @param {object} expenseData - Group expense data
 * @returns {Array} Updated split details with calculated amounts
 */
const calculateSplitAmounts = (expenseData) => {
  const { amount, splitType, splitDetails } = expenseData;
  
  if (!splitDetails || splitDetails.length === 0) {
    throw new Error('Split details are required');
  }

  const updatedSplitDetails = [...splitDetails];

  switch (splitType) {
    case 'equal':
      const equalAmount = parseFloat((amount / splitDetails.length).toFixed(2));
      updatedSplitDetails.forEach(split => {
        split.owedAmount = equalAmount;
      });
      break;

    case 'percentage':
      const totalPercentage = splitDetails.reduce((sum, split) => sum + (split.percentage || 0), 0);
      if (Math.abs(totalPercentage - 100) > 0.01) {
        throw new Error('Total percentage must equal 100%');
      }
      updatedSplitDetails.forEach(split => {
        split.owedAmount = parseFloat(((amount * (split.percentage || 0)) / 100).toFixed(2));
      });
      break;

    case 'amount':
      const totalSplitAmount = splitDetails.reduce((sum, split) => sum + (split.amount || 0), 0);
      if (Math.abs(totalSplitAmount - amount) > 0.01) {
        throw new Error('Total split amount must equal expense amount');
      }
      updatedSplitDetails.forEach(split => {
        split.owedAmount = split.amount || 0;
      });
      break;

    case 'shares':
      const totalShares = splitDetails.reduce((sum, split) => sum + (split.shares || 0), 0);
      if (totalShares <= 0) {
        throw new Error('Total shares must be greater than 0');
      }
      updatedSplitDetails.forEach(split => {
        split.owedAmount = parseFloat(((amount * (split.shares || 0)) / totalShares).toFixed(2));
      });
      break;

    default:
      throw new Error('Invalid split type');
  }

  return updatedSplitDetails;
};

/**
 * Calculate group balances for settlements
 * @param {Array} groupExpenses - Array of group expenses
 * @returns {Array} Settlement suggestions
 */
const calculateGroupBalances = (groupExpenses) => {
  const balances = new Map(); // userId -> { totalPaid, totalOwed, netBalance }
  
  // Initialize balances for all users
  const allUserIds = new Set();
  groupExpenses.forEach(expense => {
    allUserIds.add(expense.paidBy.userId.toString());
    expense.splitDetails.forEach(split => {
      allUserIds.add(split.userId.toString());
    });
  });

  allUserIds.forEach(userId => {
    balances.set(userId, { totalPaid: 0, totalOwed: 0, netBalance: 0, userInfo: null });
  });

  // Calculate balances from expenses
  groupExpenses.forEach(expense => {
    const payerId = expense.paidBy.userId.toString();
    
    // Add to payer's total paid
    if (balances.has(payerId)) {
      balances.get(payerId).totalPaid += expense.amount;
      balances.get(payerId).userInfo = {
        name: expense.paidBy.name,
        email: expense.paidBy.email
      };
    }

    // Add to each person's total owed
    expense.splitDetails.forEach(split => {
      const owerId = split.userId.toString();
      if (balances.has(owerId)) {
        balances.get(owerId).totalOwed += split.owedAmount;
        if (!balances.get(owerId).userInfo) {
          balances.get(owerId).userInfo = {
            name: split.name,
            email: split.email
          };
        }
      }
    });
  });

  // Calculate net balances
  balances.forEach((balance, userId) => {
    balance.netBalance = balance.totalPaid - balance.totalOwed;
  });

  // Generate settlement suggestions
  const settlements = [];
  const creditors = []; // People who are owed money (positive balance)
  const debtors = []; // People who owe money (negative balance)

  balances.forEach((balance, userId) => {
    if (balance.netBalance > 0.01) {
      creditors.push({ userId, ...balance });
    } else if (balance.netBalance < -0.01) {
      debtors.push({ userId, ...balance });
    }
  });

  // Create settlements using simplified algorithm
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    
    const settlementAmount = Math.min(creditor.netBalance, Math.abs(debtor.netBalance));
    
    if (settlementAmount > 0.01) {
      settlements.push({
        payer: {
          userId: debtor.userId,
          name: debtor.userInfo.name,
          email: debtor.userInfo.email
        },
        payee: {
          userId: creditor.userId,
          name: creditor.userInfo.name,
          email: creditor.userInfo.email
        },
        amount: parseFloat(settlementAmount.toFixed(2))
      });
    }

    // Update balances
    creditor.netBalance -= settlementAmount;
    debtor.netBalance += settlementAmount;

    // Move to next creditor/debtor if current one is settled
    if (creditor.netBalance <= 0.01) creditorIndex++;
    if (debtor.netBalance >= -0.01) debtorIndex++;
  }

  return settlements;
};

/**
 * Validate split configuration
 * @param {object} expenseData - Expense data with split details
 * @returns {object} Validation result
 */
const validateSplitConfiguration = (expenseData) => {
  const { amount, splitType, splitDetails } = expenseData;
  
  if (!splitDetails || splitDetails.length === 0) {
    return { isValid: false, error: 'Split details are required' };
  }

  if (amount <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }

  switch (splitType) {
    case 'percentage':
      const totalPercentage = splitDetails.reduce((sum, split) => sum + (split.percentage || 0), 0);
      if (Math.abs(totalPercentage - 100) > 0.01) {
        return { isValid: false, error: 'Total percentage must equal 100%' };
      }
      break;

    case 'amount':
      const totalSplitAmount = splitDetails.reduce((sum, split) => sum + (split.amount || 0), 0);
      if (Math.abs(totalSplitAmount - amount) > 0.01) {
        return { isValid: false, error: 'Total split amount must equal expense amount' };
      }
      break;

    case 'shares':
      const totalShares = splitDetails.reduce((sum, split) => sum + (split.shares || 0), 0);
      if (totalShares <= 0) {
        return { isValid: false, error: 'Total shares must be greater than 0' };
      }
      break;

    case 'equal':
      // No validation needed for equal split
      break;

    default:
      return { isValid: false, error: 'Invalid split type' };
  }

  return { isValid: true };
};

module.exports = {
  calculateSplitAmounts,
  calculateGroupBalances,
  validateSplitConfiguration
};
