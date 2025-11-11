const { categorizeExpense } = require('../services/aiService');
const { formatSuccessResponse, formatErrorResponse } = require('../utils/formatters');
const { HTTP_STATUS } = require('../utils/constants');
const { asyncHandler } = require('../middleware/errorHandler');

// Categorize expense using AI
const categorizeExpenseEndpoint = asyncHandler(async (req, res) => {
  const { description } = req.body;

  if (!description || description.trim().length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json(
      formatErrorResponse('Description is required for categorization', [], 'MISSING_DESCRIPTION')
    );
  }

  try {
    const category = await categorizeExpense(description);
    
    res.status(HTTP_STATUS.OK).json(
      formatSuccessResponse({
        originalDescription: description,
        suggestedCategory: category,
        confidence: 0.8 // Default confidence score
      }, 'Expense categorized successfully')
    );
  } catch (error) {
    res.status(HTTP_STATUS.OK).json(
      formatSuccessResponse({
        originalDescription: description,
        suggestedCategory: 'Others',
        confidence: 0.1,
        error: 'AI service unavailable, defaulted to Others'
      }, 'Categorization completed with fallback')
    );
  }
});

module.exports = {
  categorizeExpenseEndpoint
};
