import React, { useState } from 'react'
import { SendIcon, MicIcon } from 'lucide-react'
import Button from '../ui/Button'

const ChatInput = ({ onSendMessage, loading, disabled }) => {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !loading) {
      onSendMessage(input)
      setInput('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 dark:border-gray-600 p-4">
      <div className="flex items-end space-x-2">
        <div className="flex-1">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me about your expenses..."
            disabled={disabled || loading}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            rows="1"
            style={{ minHeight: '40px', maxHeight: '100px' }}
          />
        </div>
        
        <Button
          type="submit"
          size="sm"
          disabled={!input.trim() || loading || disabled}
          loading={loading}
          className="px-3 py-2"
        >
          <SendIcon size={16} />
        </Button>
      </div>
    </form>
  )
}

export default ChatInput
