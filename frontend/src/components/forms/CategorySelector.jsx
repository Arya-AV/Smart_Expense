import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckIcon } from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../../utils/constants'

const CategorySelector = ({ 
  selectedCategories = [], 
  onChange, 
  minSelection = 0,
  maxSelection = null,
  title = "Select Categories"
}) => {
  const [selected, setSelected] = useState(selectedCategories)

  const handleToggle = (category) => {
    let newSelected
    
    if (selected.includes(category)) {
      newSelected = selected.filter(c => c !== category)
    } else {
      if (maxSelection && selected.length >= maxSelection) {
        return // Don't allow more than max selection
      }
      newSelected = [...selected, category]
    }
    
    setSelected(newSelected)
    onChange(newSelected)
  }

  const isSelected = (category) => selected.includes(category)
  const canSelect = !maxSelection || selected.length < maxSelection
  const hasMinSelection = selected.length >= minSelection

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {selected.length} selected
          {minSelection > 0 && ` (min: ${minSelection})`}
          {maxSelection && ` (max: ${maxSelection})`}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {EXPENSE_CATEGORIES.map((category, index) => (
          <motion.button
            key={category}
            type="button"
            whileHover={{ scale: canSelect || isSelected(category) ? 1.02 : 1 }}
            whileTap={{ scale: canSelect || isSelected(category) ? 0.98 : 1 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => handleToggle(category)}
            disabled={!canSelect && !isSelected(category)}
            className={`
              p-4 text-sm rounded-xl border-2 transition-all duration-200 text-left
              ${isSelected(category)
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                : canSelect
                ? 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                : 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
              }
            `}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{category}</span>
              {isSelected(category) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <CheckIcon size={16} className="text-primary-600" />
                </motion.div>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {minSelection > 0 && !hasMinSelection && (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          Please select at least {minSelection} categories
        </p>
      )}
    </div>
  )
}

export default CategorySelector
