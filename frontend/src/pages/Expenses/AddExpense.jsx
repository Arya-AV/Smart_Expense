import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useNotification } from '../../context/NotificationContext'
import { expenseService } from '../../services/expenses'
import { aiService } from '../../services/ai'
import { 
  SaveIcon, 
  MicIcon, 
  SparklesIcon,
  CalendarIcon,
  DollarSignIcon 
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/input'
import Card from '../../components/ui/Card'
import VoiceInput from '../../components/forms/VoiceInput'
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, CURRENCY_SYMBOL } from '../../utils/constants'

const AddExpense = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useNotification()
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [showVoiceInput, setShowVoiceInput] = useState(searchParams.get('voice') === 'true')

  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    description: '',
    paymentMethod: 'UPI',
    location: '',
    tags: []
  })

  const [errors, setErrors] = useState({})

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }))
    }
  }

  // In AddExpense.jsx - Update the handleVoiceResult function
const handleVoiceResult = async (transcript) => {
  try {
    console.log('📝 Processing voice transcript:', transcript)
    
    // ✅ Parse the transcript locally (no backend call needed)
    const parsedData = parseVoiceInput(transcript)
    
    // ✅ Update form with extracted data
    setFormData(prev => ({
      ...prev,
      amount: parsedData.amount || prev.amount,
      category: parsedData.category || prev.category,
      description: parsedData.description || transcript,
      paymentMethod: parsedData.paymentMethod || prev.paymentMethod
    }))
    
    return Promise.resolve() // Return resolved promise for the VoiceInput component
    
  } catch (error) {
    console.error('Voice processing error:', error)
    throw error // Re-throw to let VoiceInput handle the error
  }
}

// ✅ Add this helper function to parse voice input
const parseVoiceInput = (text) => {
  const lowerText = text.toLowerCase()
  
  // Extract amount (look for numbers + currency words)
  const amountPatterns = [
    /(\d+(?:\.\d{1,2})?)\s*(?:rupees?|rs\.?|₹)/i,
    /(?:rupees?|rs\.?|₹)\s*(\d+(?:\.\d{1,2})?)/i,
    /(\d+(?:\.\d{1,2})?)(?:\s*(?:bucks|dollars?))/i
  ]
  
  let amount = null
  for (const pattern of amountPatterns) {
    const match = text.match(pattern)
    if (match) {
      amount = parseFloat(match[1])
      break
    }
  }
  
  // Extract category based on keywords
  const categoryKeywords = {
    'food & dining': ['lunch', 'dinner', 'breakfast', 'food', 'restaurant', 'cafe', 'pizza', 'burger', 'meal'],
    'transportation': ['taxi', 'auto', 'bus', 'train', 'metro', 'uber', 'ola', 'fuel', 'petrol'],
    'groceries': ['grocery', 'groceries', 'vegetables', 'fruits', 'supermarket', 'store'],
    'entertainment': ['movie', 'cinema', 'game', 'party', 'concert', 'show'],
    'shopping & clothing': ['shopping', 'clothes', 'shirt', 'shoes', 'dress', 'purchase'],
    'healthcare': ['doctor', 'medicine', 'hospital', 'pharmacy', 'medical']
  }
  
  let category = null
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      // Convert to proper case
      category = cat.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' & ').replace('&', '&')
      break
    }
  }
  
  // Extract description (remove amount references)
  let description = text
  for (const pattern of amountPatterns) {
    description = description.replace(pattern, '').trim()
  }
  
  // Clean up common voice artifacts
  description = description
    .replace(/^(i spent|spent|paid|pay)/i, '')
    .replace(/(for|on)\s*/i, '')
    .trim()
  
  return {
    amount,
    category,
    description: description || text,
    paymentMethod: lowerText.includes('cash') ? 'Cash' : 
                  lowerText.includes('card') ? 'Card' : 
                  lowerText.includes('upi') ? 'UPI' : null
  }
}


  const handleAICategory = async () => {
    if (!formData.description.trim()) {
      showError('Please enter a description first')
      return
    }

    try {
      setAiLoading(true)
      const result = await aiService.categorizeExpense(formData.description)
      
      if (result.suggestedCategory) {
        setFormData(prev => ({
          ...prev,
          category: result.suggestedCategory
        }))
        showSuccess('Category suggested by AI!')
      }
    } catch (error) {
      showError('Failed to get AI suggestion')
    } finally {
      setAiLoading(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount'
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Please enter a description'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      showError('Please fix the errors and try again')
      return
    }

    try {
      setLoading(true)
      
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount),
        tags: formData.tags.filter(tag => tag.trim() !== '')
      }

      await expenseService.createExpense(expenseData)
      
      showSuccess('Expense added successfully!')
      navigate('/expenses')
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to add expense')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Add New Expense</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track your spending with voice input or manual entry
        </p>
      </motion.div>

      {/* Voice Input Section */}
      {showVoiceInput && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-8 text-center bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-200 dark:border-primary-700">
            <h2 className="text-xl font-semibold mb-4 gradient-text">Voice Input</h2>
            <VoiceInput onResult={handleVoiceResult} />
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowVoiceInput(false)}
              >
                Use Manual Entry Instead
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Manual Entry Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: showVoiceInput ? 0.2 : 0.1 }}
      >
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Amount & Date Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Amount"
                name="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="0.00"
                icon={<span className="font-bold">{CURRENCY_SYMBOL}</span>}
                error={errors.amount}
                required
              />
              
              <Input
                label="Date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
                icon={<CalendarIcon size={20} />}
                error={errors.date}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Input
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="e.g., Lunch at restaurant"
                error={errors.description}
                required
              />
              
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAICategory}
                  loading={aiLoading}
                  icon={<SparklesIcon size={16} />}
                  disabled={!formData.description.trim()}
                >
                  AI Suggest Category
                </Button>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                required
              >
                <option value="">Select a category</option>
                {EXPENSE_CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-2 text-sm text-red-500">{errors.category}</p>
              )}
            </div>

            {/* Payment Method & Location Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
                >
                  {PAYMENT_METHODS.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>
              
              <Input
                label="Location (Optional)"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g., McDonald's, Mall Road"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => navigate('/expenses')}
              >
                Cancel
              </Button>
              
              {!showVoiceInput && (
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  icon={<MicIcon size={20} />}
                  onClick={() => setShowVoiceInput(true)}
                >
                  Use Voice Input
                </Button>
              )}
              
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={loading}
                icon={<SaveIcon size={20} />}
              >
                Save Expense
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>

      {/* Quick Add Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Add</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Lunch', amount: 150, category: 'Food & Dining' },
              { label: 'Auto', amount: 50, category: 'Transportation' },
              { label: 'Coffee', amount: 80, category: 'Food & Dining' },
              { label: 'Metro', amount: 30, category: 'Transportation' }
            ].map((item, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  amount: item.amount.toString(),
                  category: item.category,
                  description: item.label
                }))}
                className="text-xs"
              >
                {item.label} ₹{item.amount}
              </Button>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default AddExpense
