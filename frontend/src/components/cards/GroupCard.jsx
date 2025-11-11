import React from 'react'
import { motion } from 'framer-motion'
import { UsersIcon, TrendingUpIcon } from 'lucide-react'
import Badge from '../ui/Badge'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const GroupCard = ({ 
  group, 
  onClick,
  showStats = true 
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 cursor-pointer transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {group.name}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            {group.description}
          </p>
        </div>
        <Badge variant="primary">
          {group.groupType}
        </Badge>
      </div>

      {showStats && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <UsersIcon size={16} className="mr-2" />
              <span className="text-sm">{group.members?.length || 0} members</span>
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <TrendingUpIcon size={16} className="mr-2" />
              <span className="text-sm">{group.totalExpenses || 0} expenses</span>
            </div>
          </div>
          
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Amount</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {CURRENCY_SYMBOL}{(group.totalAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>
            
            {group.userBalance && (
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Your Balance</span>
                <span className={`text-sm font-medium ${
                  group.userBalance > 0 
                    ? 'text-green-600' 
                    : group.userBalance < 0 
                    ? 'text-red-600' 
                    : 'text-gray-600'
                }`}>
                  {group.userBalance > 0 ? '+' : ''}{CURRENCY_SYMBOL}{Math.abs(group.userBalance).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default GroupCard
