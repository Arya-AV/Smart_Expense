import api from './api'

export const chatbotApi = {
  // Send message to chatbot
  sendMessage: async (message, sessionId = null) => {
    try {
      const response = await api.post('/chatbot/chat', {
        message,
        sessionId
      })
      return response.data
    } catch (error) {
      console.error('❌ Chatbot API error:', error)
      throw error
    }
  },

  // Get conversation history
  getHistory: async (sessionId, limit = 20) => {
    try {
      const response = await api.get('/chatbot/history', {
        params: { sessionId, limit }
      })
      return response.data
    } catch (error) {
      console.error('❌ Get history error:', error)
      throw error
    }
  },

  // Clear conversation history
  clearHistory: async (sessionId) => {
    try {
      const response = await api.delete('/chatbot/history', {
        data: { sessionId }
      })
      return response.data
    } catch (error) {
      console.error('❌ Clear history error:', error)
      throw error
    }
  }
}
