const Expense = require('../models/Expense');
const GroupExpense = require('../models/GroupExpense');
const Budget = require('../models/Budget');
const { formatSuccessResponse, formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS } = require('../utils/constants');
const { asyncHandler } = require('../middleware/errorHandler');
const PDFDocument = require('pdfkit');

// ✅ Get Dashboard Data
const getDashboardData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  
  try {
    console.log('📊 Getting dashboard data for user:', userId);
    
    // Today's expenses
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setHours(23, 59, 59, 999);
    
    const todayExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: todayStart, $lte: todayEnd },
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // This month's expenses  
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const monthExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: monthStart, $lte: monthEnd },
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent transactions
    const recentTransactions = await Expense.find({
      userId,
      isDeleted: { $ne: true }
    })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

    // Category breakdown
    const categoryBreakdown = await Expense.aggregate([
      {
        $match: {
          userId,
          date: { $gte: monthStart, $lte: monthEnd },
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: '$category',
          amount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { amount: -1 }
      }
    ]);

    const dashboardData = {
      todayExpenses: todayExpenses[0] || { total: 0, count: 0 },
      monthExpenses: monthExpenses[0] || { total: 0, count: 0 },
      recentTransactions: recentTransactions || [],
      categoryBreakdown: categoryBreakdown,
      totalCategories: categoryBreakdown.length
    };

    console.log('✅ Dashboard data prepared:', dashboardData);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: dashboardData,
      message: 'Dashboard data retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: error.message
    });
  }
});

// ✅ Get Spending Trends
const getSpendingTrends = asyncHandler(async (req, res) => {
  const { timeRange = 'month' } = req.query;
  const userId = req.user._id;
  
  try {
    let dateFilter = {};
    const now = new Date();
    
    switch (timeRange) {
      case 'week':
        dateFilter = { $gte: new Date(now.setDate(now.getDate() - 7)) };
        break;
      case 'month':
        dateFilter = { $gte: new Date(now.setMonth(now.getMonth() - 1)) };
        break;
      case 'quarter':
        dateFilter = { $gte: new Date(now.setMonth(now.getMonth() - 3)) };
        break;
      case 'year':
        dateFilter = { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) };
        break;
      default:
        dateFilter = { $gte: new Date(now.setMonth(now.getMonth() - 1)) };
    }

    const trends = await Expense.aggregate([
      {
        $match: {
          userId,
          date: dateFilter,
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    const totalAmount = trends.reduce((sum, trend) => sum + trend.totalAmount, 0);
    const averageDaily = trends.length > 0 ? Math.round(totalAmount / trends.length) : 0;
    const highestDay = Math.max(...trends.map(t => t.totalAmount), 0);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        trends,
        totalAmount,
        averageDaily,
        highestDay,
        categoriesCount: trends.length
      },
      message: 'Spending trends retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch spending trends'
    });
  }
});

// ✅ Get Category Analysis  
const getCategoryAnalysis = asyncHandler(async (req, res) => {
  const { period = 'month' } = req.query;
  const userId = req.user._id;
  
  try {
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case 'week':
        dateFilter = { $gte: new Date(now.setDate(now.getDate() - 7)) };
        break;
      case 'month':
        dateFilter = { $gte: new Date(now.setMonth(now.getMonth() - 1)) };
        break;
      case 'quarter':
        dateFilter = { $gte: new Date(now.setMonth(now.getMonth() - 3)) };
        break;
      case 'year':
        dateFilter = { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) };
        break;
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
      { $sort: { totalAmount: -1 } }
    ]);

    const totalSpent = categoryData.reduce((sum, cat) => sum + cat.totalAmount, 0);

    // Add percentages
    const categoriesWithPercentage = categoryData.map(cat => ({
      ...cat,
      percentage: totalSpent > 0 ? Math.round((cat.totalAmount / totalSpent) * 100) : 0
    }));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        categories: categoriesWithPercentage,
        totalSpent
      },
      message: 'Category analysis retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Category analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category analysis'
    });
  }
});

// ✅ Export Data
const exportData = asyncHandler(async (req, res) => {
  const { format, ...params } = req.query;
  const userId = req.user._id;
  
  try {
    // Fetch expenses data
    const expenses = await Expense.find({ 
      userId, 
      isDeleted: { $ne: true }
    }).sort({ date: -1 });

    if (format === 'csv') {
      // Generate CSV
      const csvHeader = 'Date,Description,Category,Amount,Payment Method\n';
      const csvData = expenses.map(expense => 
        `${expense.date.toISOString().split('T')[0]},"${expense.description}","${expense.category}",${expense.amount},"${expense.paymentMethod}"`
      ).join('\n');
      
      const csvContent = csvHeader + csvData;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="expenses.csv"');
      res.send(csvContent);
      
    } else if (format === 'pdf') {
      // Generate PDF
      const doc = new PDFDocument();
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="expenses.pdf"');
      
      doc.pipe(res);
      
      doc.fontSize(20).text('Expense Report', 50, 50);
      doc.moveDown();
      
      let yPosition = 100;
      expenses.slice(0, 50).forEach((expense, index) => {
        doc.fontSize(10).text(
          `${index + 1}. ${expense.date.toDateString()} - ${expense.description} - ₹${expense.amount}`,
          50,
          yPosition
        );
        yPosition += 15;
      });
      
      doc.end();
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Use csv or pdf'
      });
    }
  } catch (error) {
    console.error('❌ Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Export failed'
    });
  }
});

module.exports = {
  getDashboardData,
  getSpendingTrends,
  getCategoryAnalysis,
  exportData
};
