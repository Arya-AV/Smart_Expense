import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangleIcon, CheckCircleIcon } from 'lucide-react'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const BudgetCard = ({ 
  category, 
  budgetAmount, 
  spentAmount, 
  color = 'primary',
  showProgress = true 
}) => {
  const percentage = Math.min((spentAmount / budgetAmount) * 100, 100)
  const isOverBudget = spentAmount > budgetAmount
  const isNearLimit = percentage >= 80 && !isOverBudget

  const getProgressColor = () => {
    if (isOverBudget) return 'bg-red-500'
    if (isNearLimit) return 'bg-yellow-500'
    if (percentage >= 60) return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getStatusIcon = () => {
    if (isOverBudget) return <AlertTriangleIcon size={20} className="text-red-500" />
    if (isNearLimit) return <AlertTriangleIcon size={20} className="text-yellow-500" />
    return <CheckCircleIcon size={20} className="text-green-500" />
  }

  const getStatusText = () => {
    if (isOverBudget) return 'Over Budget'
    if (isNearLimit) return 'Near Limit'
    if (percentage >= 60) return 'On Track'
    return 'Under Budget'
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {category}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {CURRENCY_SYMBOL}{spentAmount.toLocaleString('en-IN')} of {CURRENCY_SYMBOL}{budgetAmount.toLocaleString('en-IN')}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <span className={`text-sm font-medium ${
            isOverBudget ? 'text-red-600' : 
            isNearLimit ? 'text-yellow-600' : 
            'text-green-600'
          }`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {showProgress && (
        <div className="space-y-2">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              className={`h-full rounded-full ${getProgressColor()}`}
            />
          </div>
          
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              {percentage.toFixed(1)}% used
            </span>
            <span className={`font-medium ${
              isOverBudget ? 'text-red-600' : 'text-gray-900 dark:text-white'
            }`}>
              {isOverBudget 
                ? `${CURRENCY_SYMBOL}${(spentAmount - budgetAmount).toLocaleString('en-IN')} over`
                : `${CURRENCY_SYMBOL}${(budgetAmount - spentAmount).toLocaleString('en-IN')} left`
              }
            </span>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default BudgetCard
