const axios = require('axios');
const { formatErrorResponse } = require('../utils/formatters');
const { AI_PROMPTS, ALLOWED_CATEGORIES } = require('../utils/constants');

// ChatAnywhere API configuration
const CHATANYWHERE_API_URL = process.env.CHATANYWHERE_API_URL || 'https://api.chatanywhere.com/v1/chat/completions';
const CHATANYWHERE_API_KEY = process.env.CHATANYWHERE_API_KEY || '';

/**
 * Categorize expense description using ChatAnywhere API
 * @param {string} description - Expense description
 * @returns {Promise<string>} Category name
 */
const categorizeExpense = async (description) => {
  try {
    if (!description || description.trim().length === 0) {
      return 'Others';
    }

    const response = await axios.post(CHATANYWHERE_API_URL, {
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: AI_PROMPTS.CATEGORIZE_EXPENSE(description)
      }],
      max_tokens: 50,
      temperature: 0.1
    }, {
      headers: {
        'Authorization': `Bearer ${CHATANYWHERE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.data && response.data.choices && response.data.choices.length > 0) {
      let category = response.data.choices[0].message.content.trim();
      return mapCategoryName(category);
    }

    return 'Others';
  } catch (error) {
    console.error('AI categorization error:', error.message);
    return 'Others'; // Fallback to Others if AI fails
  }
};

/**
 * Map AI response to valid category names
 * @param {string} rawCategory - Raw category from AI
 * @returns {string} Valid category name
 */
const mapCategoryName = (rawCategory) => {
  const normalized = rawCategory.toLowerCase().trim();
  
  // Direct mapping for common variations
  const mapping = {
    'food': 'Food & Dining',
    'transport': 'Transportation',
    'shopping': 'Shopping & Clothing',
    'bills': 'Bills & Subscriptions',
    'entertainment': 'Entertainment',
    'healthcare': 'Healthcare',
    'education': 'Education',
    'groceries': 'Groceries',
    'rent': 'Rent & Utilities',
    'travel': 'Travel',
    'business': 'Business',
    'investment': 'Investments',
    'gifts': 'Gifts & Donations',
    'maintenance': 'Maintenance'
  };

  // Check exact match first
  if (ALLOWED_CATEGORIES.includes(rawCategory)) {
    return rawCategory;
  }

  // Check mapping
  if (mapping[normalized]) {
    return mapping[normalized];
  }

  // Partial matching for flexibility
  for (const [key, value] of Object.entries(mapping)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }

  return 'Others';
};

module.exports = {
  categorizeExpense
};
