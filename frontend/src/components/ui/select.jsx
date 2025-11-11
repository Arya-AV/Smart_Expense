import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDownIcon, CheckIcon } from 'lucide-react'
import { clsx } from 'clsx'

const Select = ({
  options = [],
  value,
  onChange,
  placeholder = 'Select option',
  label,
  error,
  disabled = false,
  className,
  showCheckIcon = true,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const selectedOption = options.find(option => option.value === value)

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
    }
  }

  const handleSelect = (option) => {
    onChange?.(option.value)
    setIsOpen(false)
  }

  const handleKeyDown = (e) => {
    if (disabled) return

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleToggle()
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div className={clsx('relative', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
        </label>
      )}

      <div className="relative">
        <motion.button
          type="button"
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          whileTap={{ scale: disabled ? 1 : 0.98 }}
          className={clsx(
            'w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 rounded-xl transition-all duration-200 text-left flex items-center justify-between',
            'focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800',
            error
              ? 'border-red-300 focus:border-red-500'
              : 'border-gray-200 dark:border-gray-600 focus:border-primary-500',
            disabled 
              ? 'bg-gray-50 dark:bg-gray-700 cursor-not-allowed opacity-50' 
              : 'hover:border-gray-300 dark:hover:border-gray-500 cursor-pointer'
          )}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={label ? `${label}-label` : undefined}
          {...props}
        >
          <span className={clsx(
            'block truncate',
            selectedOption 
              ? 'text-gray-900 dark:text-white' 
              : 'text-gray-500 dark:text-gray-400'
          )}>
            {selectedOption?.label || placeholder}
          </span>

          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="ml-2 flex-shrink-0"
          >
            <ChevronDownIcon size={20} className="text-gray-400" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsOpen(false)}
              />

              {/* Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute z-40 top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl shadow-xl max-h-60 overflow-auto"
                role="listbox"
              >
                {options.length > 0 ? (
                  options.map((option, index) => (
                    <motion.div
                      key={option.value}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      onClick={() => handleSelect(option)}
                      className={clsx(
                        'px-4 py-3 cursor-pointer transition-colors flex items-center justify-between',
                        'hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400',
                        option.value === value
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                          : 'text-gray-900 dark:text-white'
                      )}
                      role="option"
                      aria-selected={option.value === value}
                    >
                      <span className="block truncate font-medium">
                        {option.label}
                      </span>
                      
                      {showCheckIcon && option.value === value && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className="ml-2 flex-shrink-0"
                        >
                          <CheckIcon size={16} className="text-primary-600 dark:text-primary-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-center">
                    No options available
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-500 flex items-center"
        >
          <span className="mr-1">⚠️</span>
          {error}
        </motion.p>
      )}
    </div>
  )
}

export default Select
