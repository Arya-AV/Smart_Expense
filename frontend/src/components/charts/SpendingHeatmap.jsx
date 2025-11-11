import React from 'react'
import { motion } from 'framer-motion'

const SpendingHeatmap = ({ 
  data = {}, 
  title = "Spending Heatmap",
  height = 300 
}) => {
  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYear = today.getFullYear()
  
  // Get days in current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()
  
  const getIntensity = (amount) => {
    if (!amount || amount === 0) return 0
    if (amount < 100) return 1
    if (amount < 500) return 2
    if (amount < 1000) return 3
    if (amount < 2000) return 4
    return 5
  }
  
  const getColorClass = (intensity) => {
    const colors = [
      'bg-gray-100 dark:bg-gray-800',
      'bg-green-100 dark:bg-green-900/30',
      'bg-green-200 dark:bg-green-800/50',
      'bg-green-400 dark:bg-green-700',
      'bg-green-600 dark:bg-green-600',
      'bg-green-800 dark:bg-green-500'
    ]
    return colors[intensity] || colors[0]
  }
  
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const weeks = []
  
  // Build calendar grid
  let currentWeek = new Array(7).fill(null)
  
  // Fill in empty spaces before month starts
  for (let i = 0; i < firstDayOfMonth; i++) {
    currentWeek[i] = null
  }
  
  // Fill in days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = (firstDayOfMonth + day - 1) % 7
    const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const amount = data[dateKey] || 0
    
    currentWeek[dayOfWeek] = {
      day,
      amount,
      intensity: getIntensity(amount)
    }
    
    if (dayOfWeek === 6 || day === daysInMonth) {
      weeks.push([...currentWeek])
      currentWeek = new Array(7).fill(null)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6" style={{ height }}>
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        {title}
      </h3>
      
      <div className="space-y-4">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(day => (
            <div key={day} className="text-xs text-center text-gray-600 dark:text-gray-400 font-medium">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar grid */}
        <div className="space-y-2">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-2">
              {week.map((day, dayIndex) => (
                <motion.div
                  key={dayIndex}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: (weekIndex * 7 + dayIndex) * 0.02 }}
                  className={`
                    aspect-square rounded-lg flex items-center justify-center text-xs font-medium
                    ${day ? getColorClass(day.intensity) : 'bg-transparent'}
                    ${day && day.amount > 0 ? 'cursor-pointer hover:ring-2 hover:ring-primary-300' : ''}
                    transition-all duration-200
                  `}
                  title={day ? `Day ${day.day}: ₹${day.amount.toLocaleString('en-IN')}` : ''}
                >
                  {day?.day}
                </motion.div>
              ))}
            </div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <span className="text-xs text-gray-600 dark:text-gray-400">Less</span>
          <div className="flex space-x-1">
            {[0, 1, 2, 3, 4, 5].map(intensity => (
              <div
                key={intensity}
                className={`w-3 h-3 rounded-sm ${getColorClass(intensity)}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600 dark:text-gray-400">More</span>
        </div>
      </div>
    </div>
  )
}

export default SpendingHeatmap
