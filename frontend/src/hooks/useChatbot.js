import { useState, useCallback } from 'react'
import { chatbotApi } from '../services/chatbotApi'
import { useNotification } from '../context/NotificationContext'
import { v4 as uuidv4 } from 'uuid'

export const useChatbot = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(() => uuidv4())
  const { showError } = useNotification()

  const sendMessage = useCallback(async (message) => {
    if (!message.trim()) return

    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      role: 'user',
      message: message.trim(),
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMessage])
    setLoading(true)

    try {
      const response = await chatbotApi.sendMessage(message.trim(), sessionId)
      
      if (response.success) {
        const botMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          message: response.data.response,
          intent: response.data.intent,
          extractedData: response.data.extractedData,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, botMessage])
      } else {
        throw new Error(response.error || 'Failed to get response')
      }
    } catch (error) {
      console.error('❌ Send message error:', error)
      showError('Failed to send message. Please try again.')
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        message: "I'm sorry, I'm having trouble right now. Please try again later.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }, [sessionId, showError])

  const clearChat = useCallback(async () => {
    try {
      await chatbotApi.clearHistory(sessionId)
      setMessages([])
      setSessionId(uuidv4()) // Create new session
    } catch (error) {
      showError('Failed to clear chat history')
    }
  }, [sessionId, showError])

  const addWelcomeMessage = useCallback(() => {
    const welcomeMessage = {
      id: Date.now(),
      role: 'assistant',
      message: "👋 Hi! I'm your SmartExpense AI assistant. I can help you:\n\n💰 Add expenses: 'I spent ₹250 on lunch'\n📊 Check spending: 'How much did I spend this month?'\n📈 Get insights: 'Show me my spending trends'\n👥 Manage groups: 'Show my expense groups'\n\nWhat would you like to do today?",
      timestamp: new Date()
    }
    setMessages([welcomeMessage])
  }, [])

  return {
    messages,
    loading,
    sendMessage,
    clearChat,
    addWelcomeMessage
  }
}
