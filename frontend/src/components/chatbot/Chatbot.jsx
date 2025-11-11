import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { XIcon, RefreshCwIcon } from 'lucide-react'
import { useChatbot } from '../../hooks/useChatbot'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import Button from '../ui/Button'

const Chatbot = ({ isOpen, onClose }) => {
  const messagesEndRef = useRef(null)
  const { messages, loading, sendMessage, clearChat, addWelcomeMessage } = useChatbot()

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Add welcome message when component mounts
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      addWelcomeMessage()
    }
  }, [isOpen, messages.length, addWelcomeMessage])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-20 right-4 w-96 max-w-[90vw] h-[600px] max-h-[80vh] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-50"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-600 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-t-xl">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">₹</span>
            </div>
            <div>
              <h3 className="text-white font-semibold">SmartExpense AI</h3>
              <p className="text-white text-xs opacity-90">Your financial assistant</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={clearChat}
              className="text-white hover:bg-white hover:bg-opacity-20"
            >
              <RefreshCwIcon size={16} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20"
            >
              <XIcon size={16} />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg.message}
              isBot={msg.role === 'assistant'}
            />
          ))}
          
          {loading && (
            <div className="flex items-center space-x-2 text-gray-500">
              <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">AI</span>
              </div>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput
          onSendMessage={sendMessage}
          loading={loading}
          disabled={false}
        />
      </motion.div>
    </AnimatePresence>
  )
}

export default Chatbot
