import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { budgetService } from '../../services/budget'
import { useNotification } from '../../context/NotificationContext'
import { 
  PlusIcon, 
  AlertTriangleIcon,
  TrendingUpIcon,
  DollarSignIcon,
  TargetIcon,
  CheckCircleIcon,
  BellIcon,
  Edit2Icon,
  TrashIcon,
  SparklesIcon,
  RefreshCwIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { CURRENCY_SYMBOL } from '../../utils/constants'

// ✅ Month names for dropdown
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const BudgetOverview = () => {
  const [currentBudget, setCurrentBudget] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  
  // ✅ NEW: Month/Year selection state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  
  const { showError, showWarning, showSuccess } = useNotification()
  const navigate = useNavigate()

  useEffect(() => {
    fetchBudgetData()
  }, [selectedMonth, selectedYear]) // ✅ Refetch when month/year changes

  // ✅ UPDATED: Fetch budget for selected month/year
  const fetchBudgetData = async () => {
    try {
      setLoading(true)
      console.log(`📊 Fetching budget for ${selectedMonth}/${selectedYear}`)
      
      // Use the new endpoint that aggregates expenses
      const budgetData = await budgetService.getBudgetWithExpenses(selectedMonth, selectedYear)
      const alertData = await budgetService.getBudgetAlerts(selectedMonth, selectedYear).catch(() => [])
      
      console.log('🔍 Budget Data Received:', budgetData)
      setCurrentBudget(budgetData)
      setAlerts(alertData || [])
      
      const activeAlerts = (alertData || []).filter(a => !a.acknowledged)
      if (activeAlerts.length > 0) {
        showWarning(`You have ${activeAlerts.length} budget alerts for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}!`)
      }
      
    } catch (error) {
      console.error('❌ Budget error:', error)
      showError(`Failed to load budget data for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`)
    } finally {
      setLoading(false)
    }
  }

  // ✅ NEW: Refresh budget data
  const refreshBudgetData = () => {
    fetchBudgetData()
    showSuccess('Budget data refreshed!')
  }

  // ✅ FIXED: Delete budget with proper ID extraction
  const handleDeleteBudget = async () => {
    console.log('🗑️ Delete attempt for budget:', currentBudget)
    
    if (!currentBudget) {
      showError('No budget to delete')
      return
    }

    const budgetId = currentBudget._id || currentBudget.id
    if (!budgetId) {
      showError('Budget ID not found - cannot delete')
      console.error('❌ No valid ID found in budget:', currentBudget)
      return
    }

    const totalBudgetDisplay = currentBudget.totalBudget || 0

    const confirmed = window.confirm(
      `Are you sure you want to delete the budget for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}?\n\n` +
      `This will remove your ₹${totalBudgetDisplay.toLocaleString('en-IN')} budget ` +
      `and all category limits. This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setDeleting(true)
      console.log('🗑️ Calling delete API with ID:', budgetId)
      await budgetService.deleteBudget(budgetId)
      showSuccess('Budget deleted successfully!')
      
      // Reset state after deletion
      setCurrentBudget(null)
      setAlerts([])
    } catch (error) {
      console.error('❌ Delete error:', error)
      showError(error.response?.data?.message || 'Failed to delete budget. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-red-500'
    if (percentage >= 80) return 'bg-yellow-500'  
    if (percentage >= 60) return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getProgressStatus = (percentage) => {
    if (percentage >= 100) return { text: 'Over Budget', color: 'red', icon: AlertTriangleIcon }
    if (percentage >= 80) return { text: 'Near Limit ⚠️', color: 'yellow', icon: BellIcon }
    if (percentage >= 60) return { text: 'On Track', color: 'blue', icon: TrendingUpIcon }
    return { text: 'Healthy ✅', color: 'green', icon: CheckCircleIcon }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  // No budget case
  if (!currentBudget) {
    return (
      <div className="min-h-screen p-4 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Budget Overview</h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Track your spending with AI-powered categorization
              </p>
            </div>
            
            {/* ✅ NEW: Month/Year Selector for No Budget State */}
            <div className="flex space-x-4">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none"
              >
                {MONTH_NAMES.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                min="2020"
                max="2050"
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none w-24"
              />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-8 md:p-12">
            <div className="text-center">
              <TargetIcon size={64} className="mx-auto text-gray-400 mb-6" />
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">
                No budget found for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                Set up your monthly budget to start tracking spending with smart alerts and expense categorization.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  as={Link} 
                  to="/budget/set" 
                  variant="primary" 
                  size="lg" 
                  icon={<PlusIcon size={20} />}
                >
                  Create Budget for {MONTH_NAMES[selectedMonth - 1]}
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => {
                    const now = new Date()
                    setSelectedMonth(now.getMonth() + 1)
                    setSelectedYear(now.getFullYear())
                  }}
                >
                  View Current Month
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

  // Budget exists - show detailed overview
  return (
    <div className="min-h-screen p-4 space-y-6 md:space-y-8">
      {/* ✅ UPDATED: Header with Month/Year Selector */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col space-y-4 md:space-y-0 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Budget Overview</h1>
              {alerts.filter(a => !a.acknowledged).length > 0 && (
                <div className="relative">
                  <BellIcon size={20} className="md:w-6 md:h-6 text-yellow-500 animate-pulse" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 md:h-5 md:w-5 flex items-center justify-center text-[10px] md:text-xs">
                    {alerts.filter(a => !a.acknowledged).length}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                Budget for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
              </p>
              <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/20 rounded-full text-xs text-blue-700 dark:text-blue-300">
                <SparklesIcon size={10} />
                <span>Real-time Sync</span>
              </div>
            </div>
          </div>
          
          {/* ✅ NEW: Month/Year Selector in Header */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none text-sm"
            >
              {MONTH_NAMES.map((month, index) => (
                <option key={month} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
            
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              min="2020"
              max="2050"
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none w-20 text-sm"
            />
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={refreshBudgetData}
              icon={<RefreshCwIcon size={16} />}
              className="text-xs"
            >
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="flex flex-wrap gap-2 md:gap-3 justify-center sm:justify-start">
          <Button 
            as={Link} 
            to="/budget/alerts" 
            variant="outline" 
            size="sm" 
            icon={<AlertTriangleIcon size={16} />}
            className="text-xs md:text-sm"
          >
            <span className="hidden sm:inline">Alerts</span>
            <span className="sm:hidden">⚠️</span>
            {alerts.filter(a => !a.acknowledged).length > 0 && (
              <span className="ml-1">({alerts.filter(a => !a.acknowledged).length})</span>
            )}
          </Button>
          
          <Button 
            as={Link} 
            to="/budget/set" 
            variant="outline" 
            size="sm" 
            icon={<Edit2Icon size={16} />}
            className="text-xs md:text-sm"
          >
            <span className="hidden sm:inline">Edit</span>
            <span className="sm:hidden">✏️</span>
          </Button>
          
          <Button 
            onClick={handleDeleteBudget} 
            variant="outline" 
            size="sm"
            icon={<TrashIcon size={16} />}
            loading={deleting}
            className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 text-xs md:text-sm"
          >
            <span className="hidden sm:inline">Delete</span>
            <span className="sm:hidden">🗑️</span>
          </Button>
          
          <Button 
            as={Link} 
            to="/expenses/add" 
            variant="primary" 
            size="sm" 
            icon={<PlusIcon size={16} />}
            className="text-xs md:text-sm"
          >
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">+</span>
          </Button>
        </div>
      </motion.div>

      {/* ✅ RESPONSIVE: Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-3 md:p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="p-2 md:p-3 rounded-xl bg-green-500 text-white mb-2 md:mb-0 self-start">
                <DollarSignIcon size={20} />
              </div>
              <div className="md:ml-4">
                <p className="text-xs md:text-sm font-medium text-green-700 dark:text-green-300">Total Budget</p>
                <p className="text-lg md:text-2xl font-bold text-green-900 dark:text-green-100">
                  {CURRENCY_SYMBOL}{(currentBudget.totalBudget || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-3 md:p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="p-2 md:p-3 rounded-xl bg-blue-500 text-white mb-2 md:mb-0 self-start">
                <TrendingUpIcon size={20} />
              </div>
              <div className="md:ml-4">
                <p className="text-xs md:text-sm font-medium text-blue-700 dark:text-blue-300">Total Spent</p>
                <p className="text-lg md:text-2xl font-bold text-blue-900 dark:text-blue-100">
                  {CURRENCY_SYMBOL}{(currentBudget.totalSpent || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-3 md:p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="p-2 md:p-3 rounded-xl bg-purple-500 text-white mb-2 md:mb-0 self-start">
                <TargetIcon size={20} />
              </div>
              <div className="md:ml-4">
                <p className="text-xs md:text-sm font-medium text-purple-700 dark:text-purple-300">Remaining</p>
                <p className="text-lg md:text-2xl font-bold text-purple-900 dark:text-purple-100">
                  {CURRENCY_SYMBOL}{(currentBudget.totalRemaining || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-3 md:p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-700">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="p-2 md:p-3 rounded-xl bg-orange-500 text-white mb-2 md:mb-0 self-start">
                <CheckCircleIcon size={20} />
              </div>
              <div className="md:ml-4">
                <p className="text-xs md:text-sm font-medium text-orange-700 dark:text-orange-300">Budget Used</p>
                <p className="text-lg md:text-2xl font-bold text-orange-900 dark:text-orange-100">
                  {currentBudget.utilizationPercentage || 0}%
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ✅ FIXED: Category Progress Bars */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
            <h3 className="text-lg font-semibold">Category Budget Progress</h3>
            <Button as={Link} to="/budget/set" variant="outline" size="sm">
              Adjust Budgets
            </Button>
          </div>
          
          {/* ✅ FIXED: Check for categoryBudgets array correctly */}
          {currentBudget.categoryBudgets && currentBudget.categoryBudgets.length > 0 ? (
            <div className="space-y-6">
              {currentBudget.categoryBudgets.map((categoryData, index) => {
                const percentage = categoryData.budgetLimit > 0 ? (categoryData.spent / categoryData.budgetLimit) * 100 : 0
                const status = getProgressStatus(percentage)
                const StatusIcon = status.icon
                
                return (
                  <motion.div
                    key={categoryData.category}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <div className="flex items-center space-x-3">
                        <span className="font-medium text-gray-900 dark:text-white text-sm md:text-base">
                          {categoryData.category}
                        </span>
                        <div className={`flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full bg-${status.color}-100 text-${status.color}-800 dark:bg-${status.color}-900/20 dark:text-${status.color}-300`}>
                          <StatusIcon size={10} />
                          <span>{status.text}</span>
                        </div>
                      </div>
                      <span className="text-xs md:text-sm text-gray-600 dark:text-gray-400">
                        {CURRENCY_SYMBOL}{(categoryData.spent || 0).toLocaleString('en-IN')} / {CURRENCY_SYMBOL}{(categoryData.budgetLimit || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percentage, 100)}%` }}
                        transition={{ duration: 1.2, delay: 0.7 + index * 0.1, ease: "easeOut" }}
                        className={`h-full rounded-full transition-all duration-300 ${getProgressColor(percentage)}`}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center text-xs md:text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        {percentage.toFixed(1)}% used
                      </span>
                      {percentage >= 80 && (
                        <span className="text-yellow-600 dark:text-yellow-400 font-medium flex items-center gap-1">
                          <AlertTriangleIcon size={14} />
                          {percentage >= 100 ? 'Over budget!' : '80% reached!'}
                        </span>
                      )}
                    </div>

                    {percentage > 100 && (
                      <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 text-xs md:text-sm font-medium bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                        <AlertTriangleIcon size={14} />
                        <span>
                          Over budget by {CURRENCY_SYMBOL}{((categoryData.spent || 0) - (categoryData.budgetLimit || 0)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-4">No category data available for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.</p>
              <p className="text-sm">Add expenses for this month to see budget progress.</p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

export default BudgetOverview
