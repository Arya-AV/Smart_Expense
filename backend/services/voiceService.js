/**
 * Voice service using browser Web Speech API (client-side processing)
 * This eliminates server-side dependencies and works perfectly for hackathons
 */

/**
 * Process voice input data received from frontend
 * @param {string} transcribedText - Text already transcribed by browser
 * @returns {Promise<object>} Parsed voice data
 */
const processVoiceInput = async (transcribedText) => {
  try {
    const { parseVoiceInput } = require('../utils/helpers');
    
    // Parse the transcription for amount and category clues
    const parsedData = parseVoiceInput(transcribedText);

    return {
      originalText: transcribedText,
      confidence: 0.9, // Browser speech API has good accuracy
      amount: parsedData.amount,
      categoryClues: parsedData.categoryClues,
      suggestedCategory: parsedData.categoryClues.length > 0 ? parsedData.categoryClues[0] : null
    };

  } catch (error) {
    console.error('Voice processing error:', error.message);
    throw new Error('Failed to process voice input: ' + error.message);
  }
};

/**
 * Validate voice input format
 */
const validateVoiceInput = (transcribedText) => {
  if (!transcribedText || typeof transcribedText !== 'string') {
    throw new Error('Invalid voice input: text is required');
  }
  
  if (transcribedText.length > 500) {
    throw new Error('Voice input too long (max 500 characters)');
  }

  return true;
};

module.exports = {
  processVoiceInput,
  validateVoiceInput
};
