import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PlusIcon } from 'lucide-react'
import Button from './Button'

const EmptyState = ({ 
  icon: Icon = PlusIcon,
  title = "No Data Available",
  description = "Get started by adding your first item",
  actionLabel = "Add Item",
  actionLink = "/",
  onAction,
  className = ""
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-center py-12 sm:py-20 ${className}`}
    >
      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
        <Icon size={32} className="text-gray-400" />
      </div>
      
      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-3">
        {title}
      </h3>
      
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto text-sm sm:text-base">
        {description}
      </p>

      {onAction ? (
        <Button
          variant="primary"
          icon={<PlusIcon size={20} />}
          onClick={onAction}
          className="mx-auto"
        >
          {actionLabel}
        </Button>
      ) : (
        <Link to={actionLink}>
          <Button
            variant="primary"
            icon={<PlusIcon size={20} />}
            className="mx-auto"
          >
            {actionLabel}
          </Button>
        </Link>
      )}
    </motion.div>
  )
}

export default EmptyState
