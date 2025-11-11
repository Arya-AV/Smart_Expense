import React from 'react'
import { motion } from 'framer-motion'
import { UserIcon, BotIcon } from 'lucide-react'

const ChatMessage = ({ message, isBot }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-start space-x-3 mb-4 ${isBot ? '' : 'justify-end'}`}
    >
      {isBot && (
        <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
          <BotIcon size={16} className="text-white" />
        </div>
      )}
      
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
        isBot 
          ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200' 
          : 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white'
      }`}>
        <p className="text-sm whitespace-pre-wrap">{message}</p>
        <span className="text-xs opacity-70 mt-1 block">
          {new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      </div>

      {!isBot && (
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
          <UserIcon size={16} className="text-white" />
        </div>
      )}
    </motion.div>
  )
}

export default ChatMessage
