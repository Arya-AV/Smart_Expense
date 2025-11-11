import api from './api'

export const aiService = {
  // Categorize expense using AI
  categorizeExpense: async (description) => {
    const response = await api.post('/ai/categorize', { description })
    return response.data.data
  },

  // Get AI insights
  getAIInsights: async (params = {}) => {
    const response = await api.get('/ai/insights', { params })
    return response.data.data
  },

  // Process voice input with AI
  processVoiceWithAI: async (voiceData) => {
    const response = await api.post('/ai/process-voice', voiceData)
    return response.data.data
  },

  // Get spending recommendations
  getRecommendations: async () => {
    const response = await api.get('/ai/recommendations')
    return response.data.data
  }
}
