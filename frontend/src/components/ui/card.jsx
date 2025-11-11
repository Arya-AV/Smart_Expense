import React from 'react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'

const Card = ({
  children,
  className,
  hover = true,
  gradient = false,
  glassEffect = false,
  padding = 'md',
  rounded = 'xl',
  shadow = 'lg',
  ...props
}) => {
  const paddings = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10'
  }

  const roundings = {
    sm: 'rounded-lg',
    md: 'rounded-xl',
    lg: 'rounded-2xl',
    xl: 'rounded-3xl'
  }

  const shadows = {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    '2xl': 'shadow-2xl'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -8, shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={clsx(
        'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 transition-all duration-300',
        paddings[padding],
        roundings[rounded],
        shadows[shadow],
        gradient && 'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900',
        glassEffect && 'bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg border-white/20',
        hover && 'hover:shadow-2xl hover:border-gray-200 dark:hover:border-gray-600',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default Card
