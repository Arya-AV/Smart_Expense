const express = require('express');
const router = express.Router();
const { chat, getHistory, clearHistory } = require('../controllers/chatbotController');
const { authenticate } = require('../middleware/auth');
const { generalLimiter } = require('../middleware/rateLimiter');

// Apply authentication to all chatbot routes
router.use(authenticate);

// Apply rate limiting (adjust limits as needed)
router.use(generalLimiter);

// Main chat endpoint
router.post('/chat', chat);

// Get conversation history
router.get('/history', getHistory);

// Clear conversation history
router.delete('/history', clearHistory);

module.exports = router;
