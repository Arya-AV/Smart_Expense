import api from './api'

export const analyticsService = {
  // Get dashboard data
  getDashboardData: async () => {
    try {
      const response = await api.get('/analytics/dashboard')
      console.log('📊 Dashboard API response:', response.data)
      return response.data.success ? response.data.data : response.data
    } catch (error) {
      console.error('❌ Dashboard data error:', error)
      return {
        todayExpenses: { total: 0, count: 0 },
        monthExpenses: { total: 0, count: 0 },
        recentTransactions: [],
        categoryBreakdown: [],
        totalCategories: 0
      }
    }
  },

  // Get spending trends
  getSpendingTrends: async (params = {}) => {
    try {
      console.log('🔍 Fetching spending trends with params:', params)
      const response = await api.get('/analytics/trends', { params })
      console.log('📊 Trends raw response:', response.data)
      
      const data = response.data.success ? response.data.data : response.data
      
      if (data && data.trends && data.trends.length > 0) {
        return {
          trendData: {
            labels: data.trends.map(t => t._id),
            amounts: data.trends.map(t => t.totalAmount || 0)
          },
          totalExpenses: data.trends.length,
          totalAmount: data.totalAmount || 0,
          averageDaily: data.averageDaily || 0,
          highestDay: data.highestDay || 0,
          categoriesCount: data.categoriesCount || 0
        }
      }
      
      // Return empty data structure if no trends
      return {
        trendData: { labels: [], amounts: [] },
        totalExpenses: 0,
        totalAmount: 0,
        averageDaily: 0,
        highestDay: 0,
        categoriesCount: 0
      }
    } catch (error) {
      console.error('❌ Analytics trends error:', error)
      return {
        trendData: { labels: [], amounts: [] },
        totalExpenses: 0,
        totalAmount: 0,
        averageDaily: 0,
        highestDay: 0,
        categoriesCount: 0
      }
    }
  },

  // Get category analysis
  getCategoryAnalysis: async (params = {}) => {
    try {
      console.log('🔍 Calling category analysis API with params:', params)
      const response = await api.get('/analytics/categories', { params })
      console.log('📊 Category analysis raw response:', response.data)
      
      const data = response.data.success ? response.data.data : response.data
      
      if (!data || !data.categories || data.categories.length === 0) {
        return {
          categories: [],
          totalSpent: 0
        }
      }
      
      return data
    } catch (error) {
      console.error('❌ Category analysis error:', error)
      return {
        categories: [],
        totalSpent: 0
      }
    }
  },

  // Export data functionality
  exportData: async (format, params = {}) => {
    try {
      console.log('📤 Exporting data:', { format, params })
      
      const response = await api.get('/analytics/export', {
        params: { format, ...params },
        responseType: 'blob',
        timeout: 30000
      })

      if (!response.data || response.data.size === 0) {
        throw new Error('No data received from server')
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      
      const timestamp = new Date().toISOString().split('T')[0]
      const filename = `analytics-report-${timestamp}.${format}`
      link.setAttribute('download', filename)
      
      document.body.appendChild(link)
      link.click()
      
      link.remove()
      window.URL.revokeObjectURL(url)
      
      console.log('✅ Export successful:', filename)
      return { success: true, filename }
      
    } catch (error) {
      console.error('❌ Export error:', error)
      throw new Error(`Export failed: ${error.message}`)
    }
  }
}
