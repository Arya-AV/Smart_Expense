const ChatMessage = require('../models/chatMessage');
const Expense = require('../models/Expense');
const GroupExpense = require('../models/GroupExpense');
const Group = require('../models/Group');
const User = require('../models/User');
const { LangChainClient } = require('../utils/langchainClient');
const { v4: uuidv4 } = require('uuid');

class ChatbotService {
  constructor() {
    this.langchainClient = new LangChainClient();
  }

  // Main function to process user messages
  async processUserMessage(userId, message, sessionId = null) {
    const startTime = Date.now();
    
    try {
      // Create or use existing session
      if (!sessionId) {
        sessionId = uuidv4();
      }

      // Get user context for personalized responses
      const userContext = await this.getUserContext(userId);
      
      // Detect intent and extract entities
      const intent = await this.detectIntent(message);
      const entities = await this.extractEntities(message, intent);

      let response;
      let extractedData = {};

      // Route to appropriate handler based on intent
      switch (intent) {
        case 'add_expense':
          response = await this.handleAddExpense(userId, message, entities);
          extractedData = entities;
          break;
        case 'show_recent_transactions':  // ✅ NEW: Handle showing recent transactions
          response = await this.handleShowRecentTransactions(userId, message, entities);
          break;
        case 'query_expenses':
          response = await this.handleExpenseQuery(userId, message, entities);
          break;
        case 'analytics':
          response = await this.handleAnalyticsQuery(userId, message, entities);
          break;
        case 'group_expenses':
          response = await this.handleGroupExpenseQuery(userId, message, entities);
          break;
        case 'budget_inquiry':
          response = await this.handleBudgetInquiry(userId, message, entities);
          break;
        case 'category_breakdown':  // ✅ NEW: Handle category breakdown requests
          response = await this.handleCategoryBreakdown(userId, message, entities);
          break;
        case 'expense_search':  // ✅ NEW: Handle expense search requests
          response = await this.handleExpenseSearch(userId, message, entities);
          break;
        default:
          response = await this.handleGeneralQuery(userId, message, userContext);
      }

      // Validate response is not empty
      if (!response || typeof response !== 'string' || response.trim().length === 0) {
        response = "I'm sorry, I couldn't process your request properly. Please try again.";
      }

      // ✅ FIXED: Save user message first
      await ChatMessage.create({
        userId,
        sessionId,
        role: 'user',
        message: message.trim(),
        intent
      });

      // ✅ FIXED: Save assistant response with proper field name
      await ChatMessage.create({
        userId,
        sessionId,
        role: 'assistant',
        message: response,
        intent,
        extractedData,
        metadata: {
          processingTime: Date.now() - startTime,
          aiModel: 'gemini-1.5-flash'
        }
      });

      return {
        response,
        intent,
        extractedData,
        sessionId
      };

    } catch (error) {
      console.error('❌ Chatbot service error:', error);
      
      const errorResponse = "I'm sorry, I encountered an error processing your request. Please try again.";
      
      return {
        response: errorResponse,
        intent: 'error',
        extractedData: {},
        sessionId: sessionId || uuidv4()
      };
    }
  }

  // ✅ ENHANCED: Better intent detection with more specific patterns
  async detectIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    // ✅ FIXED: Show recent transactions patterns (HIGHEST PRIORITY)
    if (lowerMessage.includes('recent transactions') || 
        lowerMessage.includes('my recent transactions') ||
        lowerMessage.includes('show transactions') ||
        lowerMessage.includes('list transactions') ||
        lowerMessage.includes('my transactions') ||
        lowerMessage.includes('last transactions') ||
        (lowerMessage.includes('show') && lowerMessage.includes('recent')) ||
        (lowerMessage.includes('add') && lowerMessage.includes('recent transactions'))) {
      return 'show_recent_transactions';
    }
    
    // Category breakdown patterns
    if (lowerMessage.includes('category breakdown') ||
        lowerMessage.includes('breakdown by category') ||
        lowerMessage.includes('spending by category') ||
        lowerMessage.includes('categories') && (lowerMessage.includes('show') || lowerMessage.includes('breakdown'))) {
      return 'category_breakdown';
    }
    
    // Expense search patterns
    if (lowerMessage.includes('find expense') ||
        lowerMessage.includes('search expense') ||
        lowerMessage.includes('look for') && lowerMessage.includes('expense') ||
        (lowerMessage.includes('show') && (lowerMessage.includes('food') || lowerMessage.includes('transport') || lowerMessage.includes('shopping')))) {
      return 'expense_search';
    }
    
    // Add expense patterns (WITH AMOUNT - more specific)
    if ((lowerMessage.includes('spent') && /₹\s*\d+/.test(message)) ||
        (lowerMessage.includes('paid') && /₹\s*\d+/.test(message)) ||
        (lowerMessage.includes('bought') && /₹\s*\d+/.test(message)) ||
        /i spent ₹\d+/.test(lowerMessage) ||
        /paid ₹\d+/.test(lowerMessage)) {
      return 'add_expense';
    }
    
    // Query expense patterns
    if (lowerMessage.includes('how much') || 
        lowerMessage.includes('total spent') ||
        lowerMessage.includes('spending summary') ||
        (lowerMessage.includes('spent') && (lowerMessage.includes('today') || lowerMessage.includes('month') || lowerMessage.includes('week')))) {
      return 'query_expenses';
    }
    
    // Analytics patterns
    if (lowerMessage.includes('insight') || lowerMessage.includes('analytics') || lowerMessage.includes('trend') ||
        lowerMessage.includes('compare') || lowerMessage.includes('analysis') || lowerMessage.includes('spending pattern')) {
      return 'analytics';
    }
    
    // Group expense patterns
    if (lowerMessage.includes('group') || lowerMessage.includes('split') || lowerMessage.includes('share') ||
        lowerMessage.includes('owe') || lowerMessage.includes('owes')) {
      return 'group_expenses';
    }
    
    // Budget patterns
    if (lowerMessage.includes('budget') || lowerMessage.includes('limit') || lowerMessage.includes('overspend')) {
      return 'budget_inquiry';
    }
    
    return 'general';
  }

  // Extract entities from user message
  async extractEntities(message, intent) {
    const entities = {};
    
    if (intent === 'add_expense') {
      // Extract amount
      const amountMatch = message.match(/₹\s*(\d+(?:,\d+)*(?:\.\d{2})?)/);
      if (amountMatch) {
        entities.amount = parseFloat(amountMatch[1].replace(/,/g, ''));
      }
      
      // Enhanced category extraction
      const categories = {
        'food': 'Food & Dining',
        'lunch': 'Food & Dining',
        'dinner': 'Food & Dining',
        'breakfast': 'Food & Dining',
        'restaurant': 'Food & Dining',
        'coffee': 'Food & Dining',
        'snacks': 'Food & Dining',
        'groceries': 'Groceries',
        'grocery': 'Groceries',
        'vegetables': 'Groceries',
        'fruits': 'Groceries',
        'taxi': 'Transportation',
        'uber': 'Transportation',
        'ola': 'Transportation',
        'bus': 'Transportation',
        'metro': 'Transportation',
        'auto': 'Transportation',
        'rickshaw': 'Transportation',
        'movie': 'Entertainment',
        'cinema': 'Entertainment',
        'games': 'Entertainment',
        'shopping': 'Shopping',
        'clothes': 'Shopping',
        'shoes': 'Shopping',
        'medicine': 'Healthcare',
        'doctor': 'Healthcare',
        'hospital': 'Healthcare',
        'pharmacy': 'Healthcare',
        'electricity': 'Bills & Utilities',
        'mobile': 'Bills & Utilities',
        'internet': 'Bills & Utilities',
        'gas': 'Bills & Utilities',
        'water': 'Bills & Utilities'
      };
      
      for (const [keyword, category] of Object.entries(categories)) {
        if (message.toLowerCase().includes(keyword)) {
          entities.category = category;
          break;
        }
      }
      
      // Extract description (everything except amount)
      entities.description = message.replace(/₹\s*\d+(?:,\d+)*(?:\.\d{2})?/, '').trim();
    }
    
    // Extract time period for queries
    if (intent === 'query_expenses' || intent === 'show_recent_transactions') {
      if (message.toLowerCase().includes('today')) {
        entities.period = 'today';
      } else if (message.toLowerCase().includes('yesterday')) {
        entities.period = 'yesterday';
      } else if (message.toLowerCase().includes('this week')) {
        entities.period = 'week';
      } else if (message.toLowerCase().includes('last week')) {
        entities.period = 'last_week';
      } else if (message.toLowerCase().includes('this month')) {
        entities.period = 'month';
      } else if (message.toLowerCase().includes('last month')) {
        entities.period = 'last_month';
      }
    }
    
    return entities;
  }

  // Get user context for personalized responses
  async getUserContext(userId) {
    try {
      const user = await User.findById(userId);
      const recentExpenses = await Expense.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5);
      
      const totalThisMonth = await Expense.aggregate([
        {
          $match: {
            userId,
            date: {
              $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        userName: user?.fullName || 'User',
        monthlyTotal: totalThisMonth[0]?.total || 0,
        recentExpenses: recentExpenses.length,
        favoriteCategories: user?.selectedCategories || []
      };
    } catch (error) {
      console.error('Error getting user context:', error);
      return { userName: 'User' };
    }
  }

  // ✅ NEW: Handle showing recent transactions
  async handleShowRecentTransactions(userId, message, entities) {
    try {
      console.log('📋 Fetching recent transactions for user:', userId);
      
      // Determine how many transactions to show
      let limit = 5; // default
      if (message.toLowerCase().includes('all')) limit = 20;
      if (message.toLowerCase().includes('10')) limit = 10;
      
      // Determine time period
      let dateFilter = {};
      const now = new Date();
      
      if (entities.period === 'today') {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { $gte: today };
      } else if (entities.period === 'yesterday') {
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { $gte: yesterday, $lt: today };
      } else if (entities.period === 'week') {
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        dateFilter = { $gte: weekStart };
      } else if (entities.period === 'month') {
        dateFilter = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      }
      
      // Fetch transactions
      const query = {
        userId,
        isDeleted: { $ne: true },
        ...dateFilter
      };
      
      const recentTransactions = await Expense.find(query)
        .sort({ date: -1, createdAt: -1 })
        .limit(limit)
        .select('description amount category date paymentMethod createdAt');

      if (recentTransactions.length === 0) {
        const periodText = entities.period ? ` for ${entities.period}` : '';
        return `You don't have any transactions recorded${periodText}. Start tracking your expenses to see them here!\n\n💡 Try saying: "I spent ₹250 on lunch" to add an expense.`;
      }

      // Format the response
      const periodText = entities.period ? ` (${entities.period})` : '';
      let response = `📋 **Your Recent Transactions${periodText}** (${recentTransactions.length} found)\n\n`;
      
      let totalAmount = 0;
      recentTransactions.forEach((txn, index) => {
        totalAmount += txn.amount;
        const date = new Date(txn.date).toLocaleDateString('en-IN', { 
          month: 'short', 
          day: 'numeric' 
        });
        
        response += `${index + 1}. **${txn.description}**\n`;
        response += `   💰 ₹${txn.amount.toLocaleString('en-IN')} • 📂 ${txn.category}\n`;
        response += `   💳 ${txn.paymentMethod} • 📅 ${date}\n\n`;
      });

      response += `💵 **Total**: ₹${totalAmount.toLocaleString('en-IN')}\n\n`;
      response += `💡 **Quick Actions:**\n`;
      response += `• Say "show food expenses" for category-specific expenses\n`;
      response += `• Say "how much did I spend this month?" for summaries\n`;
      response += `• Say "I spent ₹100 on coffee" to add new expenses`;

      return response;

    } catch (error) {
      console.error('❌ Error fetching recent transactions:', error);
      return "I'm having trouble retrieving your recent transactions right now. Please try again later.";
    }
  }

  // ✅ NEW: Handle category breakdown requests
  async handleCategoryBreakdown(userId, message, entities) {
    try {
      const now = new Date();
      let dateFilter = {};
      let periodText = 'this month';
      
      // Determine time period
      if (entities.period === 'week') {
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        dateFilter = { $gte: weekStart };
        periodText = 'this week';
      } else if (entities.period === 'today') {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { $gte: today };
        periodText = 'today';
      } else {
        // Default to this month
        dateFilter = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      }

      const categoryData = await Expense.aggregate([
        {
          $match: {
            userId,
            date: dateFilter,
            isDeleted: { $ne: true }
          }
        },
        {
          $group: {
            _id: '$category',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { totalAmount: -1 }
        }
      ]);

      if (categoryData.length === 0) {
        return `You haven't recorded any expenses for ${periodText}. Start tracking to see your category breakdown!`;
      }

      const totalSpent = categoryData.reduce((sum, cat) => sum + cat.totalAmount, 0);
      let response = `📊 **Category Breakdown** (${periodText})\n\n`;
      response += `💰 **Total Spent**: ₹${totalSpent.toLocaleString('en-IN')}\n\n`;

      categoryData.forEach((cat, index) => {
        const percentage = ((cat.totalAmount / totalSpent) * 100).toFixed(1);
        const emoji = this.getCategoryEmoji(cat._id);
        
        response += `${index + 1}. ${emoji} **${cat._id}**\n`;
        response += `   💰 ₹${cat.totalAmount.toLocaleString('en-IN')} (${percentage}%)\n`;
        response += `   📊 ${cat.count} transaction${cat.count > 1 ? 's' : ''}\n\n`;
      });

      response += `💡 Say "show me food expenses" to see specific category details!`;

      return response;

    } catch (error) {
      console.error('❌ Error getting category breakdown:', error);
      return "I'm having trouble getting your category breakdown right now. Please try again later.";
    }
  }

  // ✅ NEW: Handle expense search requests
  async handleExpenseSearch(userId, message, entities) {
    try {
      let searchQuery = {};
      let searchTerm = '';
      
      // Extract search category
      const categories = ['food', 'transportation', 'shopping', 'entertainment', 'healthcare', 'groceries'];
      const foundCategory = categories.find(cat => message.toLowerCase().includes(cat));
      
      if (foundCategory) {
        const categoryMap = {
          'food': 'Food & Dining',
          'transportation': 'Transportation',
          'shopping': 'Shopping',
          'entertainment': 'Entertainment',
          'healthcare': 'Healthcare',
          'groceries': 'Groceries'
        };
        searchQuery.category = categoryMap[foundCategory];
        searchTerm = foundCategory;
      }
      
      // Extract amount range if mentioned
      const amountMatch = message.match(/₹\s*(\d+)/);
      if (amountMatch) {
        const amount = parseInt(amountMatch[1]);
        searchQuery.amount = { $gte: amount - 50, $lte: amount + 50 }; // Range search
        searchTerm += ` around ₹${amount}`;
      }

      const expenses = await Expense.find({
        userId,
        isDeleted: { $ne: true },
        ...searchQuery
      })
      .sort({ date: -1 })
      .limit(10);

      if (expenses.length === 0) {
        return `No expenses found for "${searchTerm}". Try a different search term or add some expenses first!`;
      }

      let response = `🔍 **Search Results** for "${searchTerm}" (${expenses.length} found)\n\n`;
      
      expenses.forEach((exp, index) => {
        const date = new Date(exp.date).toLocaleDateString('en-IN');
        response += `${index + 1}. **${exp.description}**\n`;
        response += `   💰 ₹${exp.amount.toLocaleString('en-IN')} • 📂 ${exp.category}\n`;
        response += `   📅 ${date}\n\n`;
      });

      return response;

    } catch (error) {
      console.error('❌ Error searching expenses:', error);
      return "I'm having trouble searching your expenses right now. Please try again later.";
    }
  }

  // ✅ ENHANCED: Better add expense handling
  async handleAddExpense(userId, message, entities) {
    // Check if this might actually be a request to show transactions
    if (!entities.amount && (message.toLowerCase().includes('recent') || message.toLowerCase().includes('transactions'))) {
      return await this.handleShowRecentTransactions(userId, message, entities);
    }

    if (!entities.amount) {
      return "I'd be happy to help you add an expense! Could you please specify the amount?\n\n💡 **Examples:**\n• 'I spent ₹250 on lunch'\n• 'Paid ₹500 for groceries'\n• 'Coffee cost me ₹150'";
    }

    if (!entities.category) {
      return `I can see you spent ₹${entities.amount}. What category should this expense be under?\n\n📂 **Available Categories:**\n• Food & Dining • Transportation • Shopping\n• Entertainment • Healthcare • Bills & Utilities\n• Groceries • Travel • Education • Others\n\n💡 Or just say: "Food" and I'll categorize it!`;
    }

    try {
      // Create the expense
      const expense = await Expense.create({
        userId,
        amount: entities.amount,
        category: entities.category,
        description: entities.description || `${entities.category} expense - ₹${entities.amount}`,
        date: new Date(),
        paymentMethod: 'Others',
        isAiCategorized: true
      });

      return `✅ **Expense Added Successfully!**\n\n💰 **Amount**: ₹${entities.amount.toLocaleString('en-IN')}\n📂 **Category**: ${entities.category}\n📝 **Description**: ${entities.description || expense.description}\n📅 **Date**: ${new Date().toLocaleDateString('en-IN')}\n💳 **Payment**: Others\n\n🎯 **Quick Actions:**\n• Say "show my recent transactions" to see all expenses\n• Say "how much did I spend today?" for daily summary`;
    } catch (error) {
      console.error('❌ Error adding expense:', error);
      return "I'm sorry, I couldn't add the expense right now. Please try again or add it manually from the Add Expense page.";
    }
  }

  // ✅ ENHANCED: Better expense queries
  async handleExpenseQuery(userId, message, entities) {
    try {
      const now = new Date();
      let dateFilter = {};
      let periodText = '';
      
      // Enhanced time period detection
      if (message.toLowerCase().includes('today')) {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { $gte: today };
        periodText = 'Today';
      } else if (message.toLowerCase().includes('yesterday')) {
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { $gte: yesterday, $lt: today };
        periodText = 'Yesterday';
      } else if (message.toLowerCase().includes('this week')) {
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        dateFilter = { $gte: weekStart };
        periodText = 'This Week';
      } else if (message.toLowerCase().includes('this month')) {
        dateFilter = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
        periodText = 'This Month';
      } else if (message.toLowerCase().includes('last month')) {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        dateFilter = { $gte: lastMonth, $lte: lastMonthEnd };
        periodText = 'Last Month';
      } else {
        // Default to this month
        dateFilter = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
        periodText = 'This Month';
      }

      const expenses = await Expense.find({
        userId,
        date: dateFilter,
        isDeleted: { $ne: true }
      });

      if (expenses.length === 0) {
        return `You haven't recorded any expenses for ${periodText.toLowerCase()}.\n\n💡 **Get Started:**\n• Say "I spent ₹100 on coffee" to add expenses\n• Use voice input or manual entry from the dashboard`;
      }

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const categories = {};
      const dailySpending = {};
      
      expenses.forEach(exp => {
        // Category totals
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
        
        // Daily spending
        const day = new Date(exp.date).toLocaleDateString('en-IN');
        dailySpending[day] = (dailySpending[day] || 0) + exp.amount;
      });

      const topCategory = Object.keys(categories).reduce((a, b) => 
        categories[a] > categories[b] ? a : b
      );

      const avgDaily = periodText === 'This Month' ? 
        (total / now.getDate()).toFixed(0) : 
        (total / expenses.length).toFixed(0);

      let response = `📊 **${periodText} Spending Summary**\n\n`;
      response += `💰 **Total Spent**: ₹${total.toLocaleString('en-IN')}\n`;
      response += `📈 **Number of Expenses**: ${expenses.length}\n`;
      response += `🏆 **Top Category**: ${topCategory} (₹${categories[topCategory].toLocaleString('en-IN')})\n`;
      response += `📅 **Daily Average**: ₹${avgDaily}\n\n`;

      // Top 3 categories
      const sortedCategories = Object.entries(categories)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3);

      response += `🎯 **Top Categories:**\n`;
      sortedCategories.forEach(([cat, amount], index) => {
        const emoji = this.getCategoryEmoji(cat);
        response += `${index + 1}. ${emoji} ${cat}: ₹${amount.toLocaleString('en-IN')}\n`;
      });

      response += `\n💡 **Quick Actions:**\n`;
      response += `• Say "show recent transactions" for detailed list\n`;
      response += `• Say "category breakdown" for spending analysis\n`;
      response += `• Say "I spent ₹100 on snacks" to add expenses`;

      return response;
    } catch (error) {
      console.error('❌ Error getting expense query:', error);
      return "I'm having trouble retrieving your expense data right now. Please try again later.";
    }
  }

  // ✅ ENHANCED: Analytics with more insights
  async handleAnalyticsQuery(userId, message, entities) {
    try {
      const now = new Date();
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const [currentMonthExpenses, lastMonthExpenses] = await Promise.all([
        Expense.find({
          userId,
          date: { $gte: currentMonth },
          isDeleted: { $ne: true }
        }),
        Expense.find({
          userId,
          date: { $gte: lastMonth, $lte: lastMonthEnd },
          isDeleted: { $ne: true }
        })
      ]);

      const currentTotal = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const lastTotal = lastMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      
      const change = currentTotal - lastTotal;
      const changePercent = lastTotal > 0 ? ((change / lastTotal) * 100).toFixed(1) : 0;

      const trend = change > 0 ? '📈 increased' : change < 0 ? '📉 decreased' : '➡️ remained same';
      const emoji = change > 0 ? '⚠️' : '✅';

      // Category analysis
      const currentCategories = {};
      currentMonthExpenses.forEach(exp => {
        currentCategories[exp.category] = (currentCategories[exp.category] || 0) + exp.amount;
      });

      const topCategory = Object.keys(currentCategories).reduce((a, b) => 
        currentCategories[a] > currentCategories[b] ? a : b, 'None'
      );

      let response = `📊 **Spending Analytics & Insights**\n\n`;
      response += `🗓️ **This Month**: ₹${currentTotal.toLocaleString('en-IN')}\n`;
      response += `🗓️ **Last Month**: ₹${lastTotal.toLocaleString('en-IN')}\n\n`;
      response += `${emoji} Your spending has ${trend} by ₹${Math.abs(change).toLocaleString('en-IN')} (${Math.abs(changePercent)}%)\n\n`;
      
      response += `📈 **Key Metrics:**\n`;
      response += `• Daily Average: ₹${Math.round(currentTotal / now.getDate()).toLocaleString('en-IN')}\n`;
      response += `• Transaction Count: ${currentMonthExpenses.length}\n`;
      response += `• Top Category: ${topCategory}\n`;
      response += `• Average per Transaction: ₹${Math.round(currentTotal / Math.max(currentMonthExpenses.length, 1)).toLocaleString('en-IN')}\n\n`;

      response += `💡 **Smart Insights:**\n`;
      if (change > 0) {
        response += `• Your spending increased this month. Consider reviewing your ${topCategory.toLowerCase()} expenses.\n`;
        response += `• Try setting a budget for your top spending categories.\n`;
      } else if (change < 0) {
        response += `• Great job managing your expenses this month!\n`;
        response += `• You saved ₹${Math.abs(change).toLocaleString('en-IN')} compared to last month.\n`;
      } else {
        response += `• Your spending is consistent with last month.\n`;
      }

      response += `\n🎯 **Recommendations:**\n`;
      response += `• Say "category breakdown" for detailed analysis\n`;
      response += `• Set up budget alerts for better control\n`;
      response += `• Track daily expenses for better insights`;

      return response;
    } catch (error) {
      console.error('❌ Error getting analytics:', error);
      return "I'm having trouble analyzing your spending data right now. Please try again later.";
    }
  }

  // Handle group expense queries (unchanged)
  async handleGroupExpenseQuery(userId, message, entities) {
    try {
      const userGroups = await Group.find({
        'members.userId': userId,
        isActive: true
      });

      if (userGroups.length === 0) {
        return "You're not part of any expense groups yet. Create or join a group to start splitting expenses with friends!\n\n💡 **Get Started:**\n• Create a new group from the Groups page\n• Split bills with friends and family\n• Track shared expenses easily";
      }

      let response = `👥 **Your Groups** (${userGroups.length})\n\n`;
      
      for (const group of userGroups.slice(0, 3)) {
        const groupExpenses = await GroupExpense.find({
          groupId: group._id,
          isActive: true
        });
        
        const totalAmount = groupExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        
        response += `📋 **${group.name}**\n`;
        response += `   💰 Total Expenses: ₹${totalAmount.toLocaleString('en-IN')}\n`;
        response += `   👥 Members: ${group.members.filter(m => m.isActive).length}\n`;
        response += `   📊 Transactions: ${groupExpenses.length}\n\n`;
      }

      response += "💡 **Ask me:**\n";
      response += "• 'How much do I owe in [group name]?'\n";
      response += "• 'Show me group expenses'\n";
      response += "• 'Split ₹500 equally among 4 friends'";

      return response;
    } catch (error) {
      console.error('❌ Error getting group expenses:', error);
      return "I'm having trouble accessing your group information right now. Please try again later.";
    }
  }

  // Handle budget inquiries (unchanged)
  async handleBudgetInquiry(userId, message, entities) {
    return "💰 **Budget Feature Coming Soon!**\n\nI'll help you set and track budgets for different categories. Here's what you can do now:\n\n📊 **Current Features:**\n• Ask about spending: 'How much did I spend this month?'\n• Get analytics: 'Show me my spending trends'\n• Track expenses: 'I spent ₹200 on groceries'\n• View transactions: 'Show my recent transactions'\n\n🚀 **Coming Soon:**\n• Monthly budget limits\n• Category-wise budgets\n• Overspend alerts\n• Budget recommendations\n\nStay tuned for smart budget management!";
  }

  // ✅ ENHANCED: Better general query handling
  async handleGeneralQuery(userId, message, userContext) {
    const lowerMessage = message.toLowerCase();
    
    // Handle common queries that might not match other intents
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return this.getHelpMessage(userContext);
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return `👋 Hello ${userContext.userName}! I'm your SmartExpense AI assistant.\n\n💰 **You've spent ₹${userContext.monthlyTotal.toLocaleString('en-IN')} this month**\n\n🤖 **I can help you:**\n• Add expenses: "I spent ₹250 on lunch"\n• View transactions: "Show my recent transactions"\n• Get summaries: "How much did I spend this week?"\n• Analyze spending: "Show me spending trends"\n\nWhat would you like to do today?`;
    }

    // Try to use AI for complex queries
    try {
      const aiResponse = await this.langchainClient.generateResponse(message, userContext);
      if (aiResponse && aiResponse.length > 10) {
        return aiResponse;
      }
    } catch (error) {
      console.log('AI response failed, using fallback');
    }

    // Fallback response
    return this.getHelpMessage(userContext);
  }

  // ✅ NEW: Help message
  getHelpMessage(userContext) {
    return `🤖 **SmartExpense AI Assistant**\n\nHi ${userContext.userName}! Here's what I can help you with:\n\n💰 **Add Expenses:**\n• "I spent ₹250 on lunch"\n• "Paid ₹500 for groceries"\n\n📋 **View Transactions:**\n• "Show my recent transactions"\n• "Show today's expenses"\n\n📊 **Get Summaries:**\n• "How much did I spend this month?"\n• "Show me category breakdown"\n\n📈 **Analytics:**\n• "Show me spending trends"\n• "Compare this month with last month"\n\n🔍 **Search:**\n• "Show me food expenses"\n• "Find expenses around ₹500"\n\n💡 **Just ask naturally - I understand context!**`;
  }

  // ✅ NEW: Get category emoji
  getCategoryEmoji(category) {
    const emojiMap = {
      'Food & Dining': '🍽️',
      'Transportation': '🚗',
      'Shopping': '🛍️',
      'Entertainment': '🎬',
      'Healthcare': '🏥',
      'Bills & Utilities': '📱',
      'Groceries': '🛒',
      'Travel': '✈️',
      'Education': '📚',
      'Business': '💼'
    };
    return emojiMap[category] || '💰';
  }

  // Get conversation history (unchanged)
  async getConversationHistory(userId, sessionId, limit = 10) {
    try {
      const messages = await ChatMessage.find({
        userId,
        sessionId,
        isActive: true
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('role message createdAt');

      return messages.reverse();
    } catch (error) {
      console.error('Error getting conversation history:', error);
      return [];
    }
  }
}

module.exports = new ChatbotService();
