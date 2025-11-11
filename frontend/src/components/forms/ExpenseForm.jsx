import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { SaveIcon, CalendarIcon, DollarSignIcon } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../utils/constants'

const ExpenseForm = ({ 
  initialData = {}, 
  onSubmit, 
  onCancel, 
  loading = false 
}) => {
  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    description: '',
    paymentMethod: 'UPI',
    location: '',
    ...initialData
  })

  const [errors, setErrors] = useState({})

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }))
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

    if (!formData.date) {
      newErrors.date = 'Please select a date'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    })
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Amount & Date */}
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
          icon={<DollarSignIcon size={20} />}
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
      <Input
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleInputChange}
        placeholder="e.g., Lunch at restaurant"
        error={errors.description}
        required
      />

      {/* Category */}
      <Select
        label="Category"
        value={formData.category}
        onChange={(value) => handleInputChange({ target: { name: 'category', value } })}
        options={EXPENSE_CATEGORIES.map(cat => ({ value: cat, label: cat }))}
        error={errors.category}
        placeholder="Select a category"
      />

      {/* Payment Method & Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Select
          label="Payment Method"
          value={formData.paymentMethod}
          onChange={(value) => handleInputChange({ target: { name: 'paymentMethod', value } })}
          options={PAYMENT_METHODS.map(method => ({ value: method, label: method }))}
        />
        
        <Input
          label="Location (Optional)"
          name="location"
          value={formData.location}
          onChange={handleInputChange}
          placeholder="e.g., McDonald's, Mall Road"
        />
      </div>

      {/* Submit Buttons */}
      <div className="flex space-x-4 pt-6">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={onCancel}
          >
            Cancel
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
    </motion.form>
  )
}

export default ExpenseForm
