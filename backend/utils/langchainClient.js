const { GoogleGenerativeAI } = require('@google/generative-ai');

class LangChainClient {
  constructor() {
    // Check for API key
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️ GEMINI_API_KEY not found. Chatbot will use fallback responses.');
      this.genAI = null;
      this.model = null;
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      console.log('✅ Gemini AI client initialized successfully');

    } catch (error) {
      console.error('❌ Gemini AI client initialization error:', error);
      this.genAI = null;
      this.model = null;
    }
  }

  // Generate response method for Gemini AI
  async generateResponse(prompt, userContext = {}, chatHistory = []) {
    // If no AI model available, return fallback response
    if (!this.model) {
      return this.getFallbackResponse(prompt);
    }

    try {
      // Create a comprehensive prompt for Gemini
      const systemPrompt = `You are SmartExpense AI, a helpful financial assistant for an Indian expense tracking app.

Context:
- User's currency: ₹ (Indian Rupees)
- Available categories: Food & Dining, Transportation, Travel, Entertainment, Shopping, Bills & Utilities, Healthcare, Education, Business, Others
- Payment methods: UPI, Cash, Card, Net Banking, Others

Guidelines:
- Be conversational and helpful in Indian context
- For expense queries, provide specific data when available
- Use Indian cultural context (₹ symbol, UPI payments, etc.)
- Keep responses under 200 words
- Be friendly and supportive

User Context: ${JSON.stringify(userContext)}

User Question: ${prompt}

Please respond helpfully:`;

      // Call Gemini AI
      const result = await this.model.generateContent(systemPrompt);
      const response = result.response;
      const text = response.text();

      console.log('✅ Gemini AI response generated successfully');
      return text;

    } catch (error) {
      console.error('❌ Gemini AI generate response error:', error);
      return this.getFallbackResponse(prompt);
    }
  }

  // Fallback response when AI is not available
  getFallbackResponse(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('spent') || lowerPrompt.includes('expense')) {
      return "I'd be happy to help you track your expenses! You can add expenses by saying something like 'I spent ₹250 on lunch' or ask me about your spending patterns.";
    }
    
    if (lowerPrompt.includes('how much') || lowerPrompt.includes('total')) {
      return "I can help you check your spending! Ask me questions like 'How much did I spend this month?' or 'Show me my food expenses'.";
    }
    
    return "Hello! I'm your SmartExpense AI assistant. I can help you:\n\n💰 Add expenses: 'I spent ₹250 on lunch'\n📊 Check spending: 'How much did I spend this month?'\n📈 Get insights: 'Show me my spending trends'\n👥 Manage groups: 'Show my expense groups'\n\nWhat would you like to do today?";
  }
}

// Export the class properly
module.exports = { LangChainClient };
