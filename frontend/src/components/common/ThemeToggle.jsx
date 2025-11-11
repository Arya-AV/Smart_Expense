import React from 'react'
import { motion } from 'framer-motion'
import { SunIcon, MoonIcon } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const ThemeToggle = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme()

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className={`relative p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ${className}`}
      aria-label="Toggle theme"
    >
      <motion.div
        initial={false}
        animate={{
          rotate: theme === 'dark' ? 180 : 0,
          scale: theme === 'dark' ? 0.8 : 1
        }}
        transition={{ duration: 0.3 }}
      >
        {theme === 'dark' ? (
          <SunIcon size={20} />
        ) : (
          <MoonIcon size={20} />
        )}
      </motion.div>
    </motion.button>
  )
}

export default ThemeToggle
