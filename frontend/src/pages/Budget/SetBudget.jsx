import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { budgetService } from '../../services/budget'
import { useNotification } from '../../context/NotificationContext'
import { SaveIcon, PlusIcon, AlertTriangleIcon, CheckCircleIcon } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Card from '../../components/ui/Card'
import { EXPENSE_CATEGORIES, CURRENCY_SYMBOL } from '../../utils/constants'

// ✅ Month names for dropdown
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const SetBudget = () => {
  const navigate = useNavigate()
  const { showSuccess, showError, showWarning } = useNotification()
  const [loading, setLoading] = useState(false)
  const [checkingExisting, setCheckingExisting] = useState(false)
  const [existingBudget, setExistingBudget] = useState(null)
  
  // ✅ Budget name and month/year selection
  const [budgetName, setBudgetName] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  
  const [budgetData, setBudgetData] = useState({
    totalBudget: '',
    period: 'monthly',
    categories: EXPENSE_CATEGORIES.reduce((acc, category) => ({
      ...acc,
      [category]: ''
    }), {}),
    rollover: true,
    alertAt80: true,
    alertAtLimit: true
  })

  const [errors, setErrors] = useState({})

  // ✅ NEW: Check for existing budget when month/year changes
  const checkExistingBudget = async (month, year) => {
    try {
      setCheckingExisting(true)
      const existingBudgets = await budgetService.getBudgets({
        month: parseInt(month),
        year: parseInt(year)
      })
      
      if (existingBudgets && existingBudgets.length > 0) {
        setExistingBudget(existingBudgets[0])
        showWarning(`Budget for ${MONTH_NAMES[month - 1]} ${year} already exists!`)
      } else {
        setExistingBudget(null)
      }
    } catch (error) {
      console.error('Error checking existing budget:', error)
      setExistingBudget(null)
    } finally {
      setCheckingExisting(false)
    }
  }

  // ✅ NEW: Handle month change with duplicate check
  const handleMonthChange = (newMonth) => {
    setSelectedMonth(newMonth)
    checkExistingBudget(newMonth, selectedYear)
  }

  // ✅ NEW: Handle year change with duplicate check
  const handleYearChange = (newYear) => {
    setSelectedYear(newYear)
    checkExistingBudget(selectedMonth, newYear)
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setBudgetData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleCategoryBudget = (category, value) => {
    setBudgetData(prev => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: value
      }
    }))
    
    if (errors.categories) {
      setErrors(prev => ({ ...prev, categories: null }))
    }
  }

  const calculateTotalFromCategories = () => {
    return Object.values(budgetData.categories)
      .reduce((total, amount) => total + (parseFloat(amount) || 0), 0)
  }

  // ✅ FIXED: Distribute equally function
  const distributeBudgetEqually = () => {
    const totalBudget = parseFloat(budgetData.totalBudget) || 0
    
    if (totalBudget === 0) {
      showError('Please enter a total budget amount first')
      return
    }
    
    const numberOfCategories = EXPENSE_CATEGORIES.length
    const amountPerCategory = Math.floor(totalBudget / numberOfCategories)
    const remainder = totalBudget - (amountPerCategory * numberOfCategories)
    
    setBudgetData(prev => {
      const newCategories = {}
      EXPENSE_CATEGORIES.forEach((category, index) => {
        // Add remainder to first category to account for rounding
        newCategories[category] = (amountPerCategory + (index === 0 ? remainder : 0)).toString()
      })
      
      return {
        ...prev,
        categories: newCategories
      }
    })
    
    showSuccess(`Budget distributed equally: ${CURRENCY_SYMBOL}${amountPerCategory.toLocaleString('en-IN')} per category${remainder > 0 ? ` (${CURRENCY_SYMBOL}${remainder} extra to ${EXPENSE_CATEGORIES[0]})` : ''}`)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!budgetData.totalBudget || parseFloat(budgetData.totalBudget) <= 0) {
      newErrors.totalBudget = 'Please enter a valid total budget amount'
    }

    const categoryTotal = calculateTotalFromCategories()
    const totalBudget = parseFloat(budgetData.totalBudget) || 0
    
    if (categoryTotal > totalBudget) {
      newErrors.categories = `Category budgets (${CURRENCY_SYMBOL}${categoryTotal.toLocaleString('en-IN')}) exceed total budget (${CURRENCY_SYMBOL}${totalBudget.toLocaleString('en-IN')})`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // ✅ NEW: Handle viewing existing budget
  const handleViewExistingBudget = () => {
    navigate('/budget')
  }

  // ✅ COMPLETE: Enhanced submit handler with duplicate prevention
  const handleSubmit = async (e) => {
    e.preventDefault()

    // ✅ Check for existing budget first
    if (existingBudget) {
      showError(`Budget for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} already exists! Please edit the existing budget or choose a different month/year.`)
      return
    }

    if (!validateForm()) {
      showError('Please fix the errors and try again')
      return
    }

    try {
      setLoading(true)
      
      // ✅ Final check before creation
      const finalCheck = await budgetService.getBudgets({
        month: selectedMonth,
        year: selectedYear
      })
      
      if (finalCheck && finalCheck.length > 0) {
        showError(`Budget for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} was just created by another session. Please refresh and try again.`)
        setExistingBudget(finalCheck[0])
        return
      }

      // Create budget payload
      const budgetPayload = {
        budgetName: budgetName || undefined,
        budgetType: 'monthly',
        month: selectedMonth,
        year: selectedYear,
        totalBudgetLimit: parseFloat(budgetData.totalBudget),
        categoryBudgets: Object.entries(budgetData.categories)
          .filter(([_, amount]) => amount && parseFloat(amount) > 0)
          .map(([category, amount]) => ({
            category,
            budgetLimit: parseFloat(amount),
            spent: 0,
            remaining: parseFloat(amount)
          })),
        enableRollover: budgetData.rollover,
        enableAlerts: true,
        alertThresholds: {
          warning: budgetData.alertAt80 ? 80 : 100,
          critical: budgetData.alertAtLimit ? 95 : 100
        },
        notes: budgetName ? `${budgetName} - Created on ${new Date().toLocaleDateString()}` : `Budget created on ${new Date().toLocaleDateString()}`
      }

      console.log('🚀 Creating budget with payload:', budgetPayload)

      await budgetService.createBudget(budgetPayload)
      
      showSuccess(`Budget for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} created successfully!`)
      navigate('/budget')
    } catch (error) {
      console.error('Budget creation error:', error)
      
      let errorMessage = 'Failed to set budget'
      
      if (error.response?.status === 409) {
        errorMessage = `A budget for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} already exists. Please edit the existing budget instead.`
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error?.message) {
        errorMessage = error.response.data.error.message
      }
      
      showError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const categoryTotal = calculateTotalFromCategories()
  const totalBudget = parseFloat(budgetData.totalBudget) || 0
  const remaining = totalBudget - categoryTotal

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Set Budget</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Plan your monthly spending and set category-wise limits
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          {/* ✅ Budget Information with Existing Budget Alert */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <Card className="p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">Budget Information</h3>
              
              {/* ✅ NEW: Existing Budget Warning */}
              {existingBudget && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg"
                >
                  <div className="flex items-start space-x-3">
                    <AlertTriangleIcon size={20} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                        Budget Already Exists
                      </h4>
                      <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                        A budget for {MONTH_NAMES[selectedMonth - 1]} {selectedYear} already exists with a total of {CURRENCY_SYMBOL}{(existingBudget.totalBudget || 0).toLocaleString('en-IN')}.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleViewExistingBudget}
                          className="text-yellow-700 border-yellow-300 hover:bg-yellow-100 dark:text-yellow-300 dark:border-yellow-600"
                        >
                          View Existing Budget
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedMonth(selectedMonth === 12 ? 1 : selectedMonth + 1)
                            if (selectedMonth === 12) setSelectedYear(selectedYear + 1)
                          }}
                          className="text-yellow-700 border-yellow-300 hover:bg-yellow-100 dark:text-yellow-300 dark:border-yellow-600"
                        >
                          Choose Next Month
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Budget Name */}
                <div className="md:col-span-1">
                  <Input
                    label="Budget Name (Optional)"
                    name="budgetName"
                    value={budgetName}
                    onChange={(e) => setBudgetName(e.target.value)}
                    placeholder="e.g., Family Budget"
                    disabled={loading || checkingExisting}
                  />
                </div>
                
                {/* Month Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Month {checkingExisting && <span className="text-xs text-blue-600">(Checking...)</span>}
                  </label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => handleMonthChange(parseInt(e.target.value))}
                    disabled={loading || checkingExisting}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                  >
                    {MONTH_NAMES.map((month, index) => (
                      <option key={month} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Year Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Year
                  </label>
                  <input
                    type="number"
                    value={selectedYear}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                    min="2020"
                    max="2050"
                    disabled={loading || checkingExisting}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                  />
                </div>
              </div>
              
              {/* Display selected period */}
              <div className={`mt-4 p-3 rounded-lg ${existingBudget ? 'bg-red-50 dark:bg-red-900/20 border border-red-200' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                <div className="flex items-center space-x-2">
                  {existingBudget ? (
                    <AlertTriangleIcon size={16} className="text-red-600" />
                  ) : (
                    <CheckCircleIcon size={16} className="text-blue-600" />
                  )}
                  <p className={`text-sm ${existingBudget ? 'text-red-700 dark:text-red-300' : 'text-blue-700 dark:text-blue-300'}`}>
                    <strong>Budget Period:</strong> {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                    {budgetName && <span> ({budgetName})</span>}
                    {existingBudget && <span className="ml-2 font-semibold">⚠️ Already Exists</span>}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Total Budget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">Total Budget</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Total Monthly Budget"
                  name="totalBudget"
                  type="number"
                  step="0.01"
                  min="0"
                  value={budgetData.totalBudget}
                  onChange={handleInputChange}
                  placeholder="10000"
                  icon={<span className="font-bold">{CURRENCY_SYMBOL}</span>}
                  error={errors.totalBudget}
                  disabled={loading || !!existingBudget}
                  required
                />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Budget Period
                  </label>
                  <select
                    name="period"
                    value={budgetData.period}
                    onChange={handleInputChange}
                    disabled={loading || !!existingBudget}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Category Budgets */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
                <div>
                  <h3 className="text-lg font-semibold">Category Budgets</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Allocate your budget across different spending categories
                  </p>
                </div>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={distributeBudgetEqually}
                  icon={<PlusIcon size={16} />}
                  disabled={!budgetData.totalBudget || loading || !!existingBudget}
                >
                  Distribute Equally
                </Button>
              </div>

              {/* Budget Summary */}
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Budget</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {CURRENCY_SYMBOL}{totalBudget.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Allocated</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {CURRENCY_SYMBOL}{categoryTotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Remaining</p>
                    <p className={`text-lg font-semibold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {remaining >= 0 ? '+' : ''}{CURRENCY_SYMBOL}{Math.abs(remaining).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              {errors.categories && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.categories}</p>
                </div>
              )}

              {/* Category Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {EXPENSE_CATEGORIES.map((category) => (
                  <div key={category} className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      {category}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                        {CURRENCY_SYMBOL}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={budgetData.categories[category]}
                        onChange={(e) => handleCategoryBudget(category, e.target.value)}
                        disabled={loading || !!existingBudget}
                        className="w-full pl-8 pr-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                        placeholder="0"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Budget Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">Budget Settings</h3>
              
              <div className="space-y-4">
                {[
                  { 
                    key: 'rollover', 
                    label: 'Budget Rollover', 
                    description: 'Carry unused budget to next period' 
                  },
                  { 
                    key: 'alertAt80', 
                    label: '80% Alert', 
                    description: 'Alert when reaching 80% of budget' 
                  },
                  { 
                    key: 'alertAtLimit', 
                    label: 'Limit Alert', 
                    description: 'Alert when budget limit is exceeded' 
                  }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {setting.label}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {setting.description}
                      </p>
                    </div>
                    
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name={setting.key}
                        checked={budgetData[setting.key]}
                        onChange={handleInputChange}
                        disabled={loading || !!existingBudget}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4"
          >
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => navigate('/budget')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={existingBudget ? "secondary" : "primary"}
              fullWidth
              loading={loading}
              disabled={!!existingBudget || checkingExisting}
              icon={<SaveIcon size={20} />}
            >
              {existingBudget ? 'Budget Already Exists' : 'Save Budget'}
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  )
}

export default SetBudget
