import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { analyticsService } from '../../services/analytics'
import { useNotification } from '../../context/NotificationContext'
import { DownloadIcon, CalendarIcon, TrendingUpIcon, PieChartIcon } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import LineChart from '../../components/charts/LineChart'
import PieChart from '../../components/charts/PieChart'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const SpendingTrends = () => {
  const [analyticsData, setAnalyticsData] = useState(null)
  const [categoryData, setCategoryData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('month')
  const [exportLoading, setExportLoading] = useState(false)
  const { showError, showSuccess } = useNotification()

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      
      // Fetch trends and category data in parallel
      const [trendsData, categoryAnalysis] = await Promise.all([
        analyticsService.getSpendingTrends({ timeRange }),
        analyticsService.getCategoryAnalysis({ period: timeRange })
      ])
      
      console.log('📊 Trends data:', trendsData)
      console.log('📊 Category data:', categoryAnalysis)
      
      setAnalyticsData(trendsData)
      setCategoryData(processCategoryDataForChart(categoryAnalysis))
      
    } catch (error) {
      console.error('❌ Analytics fetch error:', error)
      showError('Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  const processCategoryDataForChart = (rawData) => {
    if (!rawData || !rawData.categories || rawData.categories.length === 0) {
      return null
    }

    const colors = [
      '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#A855F7',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ]

    return {
      labels: rawData.categories.map(cat => cat._id),
      datasets: [{
        label: 'Spending by Category',
        data: rawData.categories.map(cat => cat.totalAmount),
        backgroundColor: colors.slice(0, rawData.categories.length),
        borderWidth: 2,
        borderColor: '#fff'
      }]
    }
  }

  const exportData = async (format) => {
    try {
      setExportLoading(true)
      await analyticsService.exportData(format, { timeRange })
      showSuccess(`Report exported as ${format.toUpperCase()}`)
    } catch (error) {
      showError('Failed to export data')
    } finally {
      setExportLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading analytics data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Detailed insights into your spending patterns
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          
          {/* Export Buttons */}
          <Button
            variant="outline"
            size="sm"
            icon={<DownloadIcon size={16} />}
            onClick={() => exportData('csv')}
            loading={exportLoading}
            disabled={exportLoading}
          >
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<DownloadIcon size={16} />}
            onClick={() => exportData('pdf')}
            loading={exportLoading}
            disabled={exportLoading}
          >
            PDF
          </Button>
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trend Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <TrendingUpIcon size={20} className="text-blue-500 mr-2" />
              <h3 className="text-lg font-semibold">Spending Trend</h3>
            </div>
            {analyticsData?.trendData && analyticsData.trendData.amounts.length > 0 ? (
              <LineChart
                data={analyticsData.trendData.amounts}
                labels={analyticsData.trendData.labels}
                height={300}
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-4xl mb-2">📈</div>
                  <p>No spending data available for this period</p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <PieChartIcon size={20} className="text-green-500 mr-2" />
              <h3 className="text-lg font-semibold">Category Breakdown</h3>
            </div>
            {categoryData ? (
              <PieChart
                data={categoryData}
                height={300}
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-4xl mb-2">📊</div>
                  <p>No category data available</p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { 
            label: 'Total Expenses', 
            value: analyticsData?.totalAmount || 0, 
            color: 'blue',
            format: 'currency' 
          },
          { 
            label: 'Average Daily', 
            value: analyticsData?.averageDaily || 0, 
            color: 'green',
            format: 'currency' 
          },
          { 
            label: 'Highest Day', 
            value: analyticsData?.highestDay || 0, 
            color: 'purple',
            format: 'currency' 
          },
          { 
            label: 'Categories Used', 
            value: analyticsData?.categoriesCount || 0, 
            color: 'orange',
            format: 'number' 
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <Card className={`p-6 bg-gradient-to-br from-${stat.color}-50 to-${stat.color}-100 dark:from-${stat.color}-900/20 dark:to-${stat.color}-800/20 border-${stat.color}-200 dark:border-${stat.color}-700`}>
              <div className="text-center">
                <p className={`text-sm font-medium text-${stat.color}-700 dark:text-${stat.color}-300`}>
                  {stat.label}
                </p>
                <p className={`text-2xl font-bold text-${stat.color}-900 dark:text-${stat.color}-100`}>
                  {stat.format === 'currency' 
                    ? `${CURRENCY_SYMBOL}${stat.value.toLocaleString('en-IN')}`
                    : stat.value
                  }
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default SpendingTrends
