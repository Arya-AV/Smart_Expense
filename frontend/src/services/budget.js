import api from './api'

export const budgetService = {
  // Get budgets with query parameters
  getBudgets: async (params = {}) => {
    const response = await api.get('/budgets', { params })
    return response.data.data
  },

  // Get current month budget
  getCurrentBudget: async () => {
    const response = await api.get('/budgets/current')
    return response.data.data
  },

  // ✅ NEW: Get budget with expenses for specific month/year
  getBudgetWithExpenses: async (month, year) => {
    const response = await api.get('/budgets/with-expenses', {
      params: { month, year }
    })
    return response.data.data
  },

  // Create budget
  createBudget: async (budgetData) => {
    const response = await api.post('/budgets', budgetData)
    return response.data.data
  },

  // Update budget
  updateBudget: async (id, budgetData) => {
    const response = await api.put(`/budgets/${id}`, budgetData)
    return response.data.data
  },

  // Delete budget
  deleteBudget: async (id) => {
    const response = await api.delete(`/budgets/${id}`)
    return response.data.data
  },

  // Get budget alerts
  getBudgetAlerts: async (month, year) => {
    const response = await api.get('/budgets/alerts', {
      params: { month, year }
    })
    return response.data.data
  }
}
