import api from './api'

export const expenseService = {
  // Get expenses with pagination and filters
  getExpenses: async (params = {}) => {
    const response = await api.get('/expenses', { params })
    console.log('📊 Raw API response:', response.data)
    
    // Handle different response structures safely
    if (response.data.success && response.data.expenses) {
      return response.data // Return the whole payload
    } else if (response.data.data) {
      return response.data.data // Legacy format
    } else {
      return { expenses: [], total: 0 } // Fallback
    }
  },

  // Get single expense
  getExpense: async (id) => {
    const response = await api.get(`/expenses/${id}`)
    return response.data.success ? response.data.data : response.data
  },

  // Create new expense
  createExpense: async (expenseData) => {
    const response = await api.post('/expenses', expenseData)
    return response.data.success ? response.data.data : response.data
  },

  // Update expense
  updateExpense: async (id, expenseData) => {
    const response = await api.put(`/expenses/${id}`, expenseData)
    return response.data.success ? response.data.data : response.data
  },

  // Delete expense
  deleteExpense: async (id) => {
    const response = await api.delete(`/expenses/${id}`)
    return response.data
  },

  // Process voice input
  processVoiceInput: async (voiceData) => {
    const response = await api.post('/expenses/voice', voiceData)
    return response.data.success ? response.data.data : response.data
  },

  // Get category statistics
  getCategoryStats: async (params = {}) => {
    const response = await api.get('/expenses/categories/stats', { params })
    return response.data.success ? response.data.data : response.data
  },

  // Upload receipt
  uploadReceipt: async (file, expenseId) => {
    const formData = new FormData()
    formData.append('receipt', file)
    formData.append('expenseId', expenseId)
    
    const response = await api.post('/expenses/upload-receipt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data.success ? response.data.data : response.data
  }
}
