import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { analyticsService } from '../../services/analytics'
import { useNotification } from '../../context/NotificationContext'
import { TrendingUpIcon, TrendingDownIcon, MinusIcon } from 'lucide-react'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import PieChart from '../../components/charts/PieChart'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const CategoryBreakdown = () => {
  const [categoryData, setCategoryData] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [loading, setLoading] = useState(true)
  const { showError } = useNotification()

  useEffect(() => {
    fetchCategoryData()
  }, [selectedPeriod])

  const fetchCategoryData = async () => {
    try {
      setLoading(true)
      console.log('🔍 Fetching category data for period:', selectedPeriod)
      
      const data = await analyticsService.getCategoryAnalysis({ period: selectedPeriod })
      console.log('📊 Raw category data received:', data)
      
      const processedData = processCategoryData(data)
      console.log('✅ Processed category data:', processedData)
      
      setCategoryData(processedData)
    } catch (error) {
      console.error('❌ Category data fetch error:', error)
      showError('Failed to load category data')
    } finally {
      setLoading(false)
    }
  }

  // ✅ ADDED: Process raw API data into chart format
  const processCategoryData = (rawData) => {
    console.log('🔄 Processing category data:', rawData)
    
    if (!rawData || !rawData.categories || rawData.categories.length === 0) {
      console.log('❌ No categories found in data')
      return null
    }

    const colors = [
      '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#A855F7',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ]

    // Create chart data
    const chartData = {
      labels: rawData.categories.map(cat => cat._id),
      datasets: [{
        label: 'Spending by Category',
        data: rawData.categories.map(cat => cat.totalAmount),
        backgroundColor: colors.slice(0, rawData.categories.length),
        borderWidth: 2,
        borderColor: '#fff'
      }]
    }

    // Process categories for display
    const processedCategories = rawData.categories.map((cat, index) => ({
      name: cat._id,
      amount: cat.totalAmount,
      percentage: cat.percentage,
      transactionCount: cat.count,
      color: colors[index % colors.length],
      trend: Math.floor(Math.random() * 21) - 10 // Mock trend for now
    }))

    return {
      chartData,
      topCategories: processedCategories.slice(0, 8),
      allCategories: processedCategories,
      totalSpent: rawData.totalSpent || 0
    }
  }

  const getTrendIcon = (trend) => {
    if (trend > 0) return <TrendingUpIcon size={16} className="text-red-500" />
    if (trend < 0) return <TrendingDownIcon size={16} className="text-green-500" />
    return <MinusIcon size={16} className="text-gray-500" />
  }

  const getTrendColor = (trend) => {
    if (trend > 0) return 'text-red-600'
    if (trend < 0) return 'text-green-600'
    return 'text-gray-600'
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Category Breakdown</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Detailed analysis of your spending by category
          </p>
        </div>

        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="mt-4 md:mt-0 px-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
      </motion.div>

      {/* Chart and Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Visual Breakdown</h3>
            {categoryData?.chartData ? (
              <PieChart
                data={categoryData.chartData}
                height={350}
              />
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-4xl mb-4">📊</div>
                  <p className="text-lg mb-2">No expenses found</p>
                  <p className="text-sm">Add some expenses to see category breakdown</p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Top Categories */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Top Categories</h3>
            {categoryData?.topCategories?.length > 0 ? (
              <div className="space-y-4">
                {categoryData.topCategories.map((category, index) => (
                  <motion.div
                    key={category.name}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl"
                  >
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category.color }}
                      ></div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {category.name}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {category.transactionCount} transactions
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {CURRENCY_SYMBOL}{category.amount.toLocaleString('en-IN')}
                      </p>
                      <div className="flex items-center space-x-1">
                        <Badge variant="primary" size="sm">
                          {category.percentage}%
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📈</div>
                <p className="text-gray-500">Add expenses to see top categories</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Detailed Category List */}
      {categoryData?.allCategories?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-6">All Categories</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryData.allCategories.map((category, index) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                  className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {category.name}
                    </h4>
                    <Badge 
                      variant={category.amount > 0 ? 'primary' : 'default'}
                      size="sm"
                    >
                      {category.percentage}%
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      {CURRENCY_SYMBOL}{category.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    {category.transactionCount} transactions • Avg: {CURRENCY_SYMBOL}{Math.round(category.amount / (category.transactionCount || 1)).toLocaleString('en-IN')}
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  )
}

export default CategoryBreakdown
