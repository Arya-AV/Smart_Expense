const chatbotService = require('../services/chatbotService');
const { asyncHandler } = require('../middleware/errorHandler');
const { HTTP_STATUS } = require('../utils/constants');

// Handle chat messages
const chat = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { message, sessionId } = req.body;

  console.log('💬 Chat request from user:', userId);
  console.log('💬 Message:', message);

  // Validate input
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: 'Message is required and cannot be empty'
    });
  }

  if (message.length > 500) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: 'Message is too long. Please keep it under 500 characters.'
    });
  }

  try {
    const result = await chatbotService.processUserMessage(
      userId, 
      message.trim(), 
      sessionId
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        response: result.response,
        intent: result.intent,
        extractedData: result.extractedData,
        sessionId: result.sessionId
      }
    });

  } catch (error) {
    console.error('❌ Chat controller error:', error);
    
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: 'I apologize, but I encountered an error. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get conversation history
const getHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId, limit = 20 } = req.query;

  if (!sessionId) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: 'Session ID is required'
    });
  }

  try {
    const history = await chatbotService.getConversationHistory(
      userId, 
      sessionId, 
      parseInt(limit)
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        messages: history,
        count: history.length
      }
    });

  } catch (error) {
    console.error('❌ Get history error:', error);
    
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: 'Failed to retrieve conversation history'
    });
  }
});

// Clear conversation history
const clearHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: 'Session ID is required'
    });
  }

  try {
    const ChatMessage = require('../models/chatMessage');
    
    await ChatMessage.updateMany(
      { userId, sessionId },
      { isActive: false }
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Conversation history cleared successfully'
    });

  } catch (error) {
    console.error('❌ Clear history error:', error);
    
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: 'Failed to clear conversation history'
    });
  }
});

module.exports = {
  chat,
  getHistory,
  clearHistory
};
