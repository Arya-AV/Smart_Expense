import React from 'react'
import { motion } from 'framer-motion'
import { EditIcon, TrashIcon, MapPinIcon } from 'lucide-react'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const ExpenseCard = ({ 
  expense, 
  onEdit, 
  onDelete, 
  onClick,
  showActions = true 
}) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    })
  }

  return (
    <motion.div
      whileHover={{ y: -4, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 cursor-pointer transition-all duration-300"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
            {expense.category?.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {expense.description}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {formatDate(expense.date)}
            </p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {CURRENCY_SYMBOL}{expense.amount?.toLocaleString('en-IN')}
          </div>
          <Badge variant="primary" size="sm">
            {expense.category}
          </Badge>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
          <span>{expense.paymentMethod}</span>
          {expense.location && (
            <>
              <span>•</span>
              <div className="flex items-center">
                <MapPinIcon size={14} className="mr-1" />
                {expense.location}
              </div>
            </>
          )}
        </div>

        {showActions && (
          <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="outline"
              size="sm"
              icon={<EditIcon size={14} />}
              onClick={onEdit}
            />
            <Button
              variant="outline"
              size="sm"
              icon={<TrashIcon size={14} />}
              onClick={onDelete}
              className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
            />
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default ExpenseCard
