import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUpIcon, TrendingDownIcon } from 'lucide-react'

const SummaryCard = ({ 
  title, 
  amount, 
  icon: Icon,
  trend,
  trendPercentage,
  color = 'primary',
  className = ''
}) => {
  const colorClasses = {
    primary: 'from-primary-500 to-primary-600 bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300',
    secondary: 'from-secondary-500 to-secondary-600 bg-secondary-50 dark:bg-secondary-900/20 border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-300',
    success: 'from-green-500 to-green-600 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700 text-green-700 dark:text-green-300',
    danger: 'from-red-500 to-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-300',
    warning: 'from-yellow-500 to-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300'
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      className={`p-6 bg-gradient-to-br ${colorClasses[color]} rounded-xl border transition-all duration-300 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color].split(' ')[0]} ${colorClasses[color].split(' ')[1]} text-white`}>
            <Icon size={24} />
          </div>
          <div>
            <p className={`text-sm font-medium ${colorClasses[color].split('text-')[1]}`}>
              {title}
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {typeof amount === 'number' ? `₹${amount.toLocaleString('en-IN')}` : amount}
            </p>
          </div>
        </div>

        {trend && (
          <div className={`flex items-center space-x-1 ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
            {trend === 'up' && <TrendingUpIcon size={16} />}
            {trend === 'down' && <TrendingDownIcon size={16} />}
            <span className="text-sm font-medium">
              {trendPercentage}%
            </span>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default SummaryCard
