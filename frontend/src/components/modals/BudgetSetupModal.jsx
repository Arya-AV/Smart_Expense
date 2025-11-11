import React, { useState } from 'react'
import { budgetService } from '../../services/budget'
import { useNotification } from '../../context/NotificationContext'
import { SaveIcon } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { EXPENSE_CATEGORIES, CURRENCY_SYMBOL } from '../../utils/constants'

const BudgetSetupModal = ({ isOpen, onClose, category, onBudgetSet }) => {
  const [loading, setLoading] = useState(false)
  const [budgetAmount, setBudgetAmount] = useState('')
  const [error, setError] = useState('')
  const { showSuccess, showError } = useNotification()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!budgetAmount || isNaN(budgetAmount) || parseFloat(budgetAmount) <= 0) {
      setError('Please enter a valid budget amount')
      return
    }

    try {
      setLoading(true)
      
      const budgetData = {
        category,
        budgetAmount: parseFloat(budgetAmount),
        period: 'monthly'
      }

      await budgetService.setBudgetForCategory(budgetData)
      
      showSuccess(`Budget set for ${category}!`)
      onBudgetSet?.(budgetData)
      onClose()
      setBudgetAmount('')
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to set budget')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Set Budget for ${category}`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Set your monthly spending limit for <strong>{category}</strong> expenses.
          </p>
          
          <Input
            label="Monthly Budget Amount"
            type="number"
            step="0.01"
            min="0"
            value={budgetAmount}
            onChange={(e) => {
              setBudgetAmount(e.target.value)
              setError('')
            }}
            placeholder="5000"
            icon={<span className="font-bold">{CURRENCY_SYMBOL}</span>}
            error={error}
            required
          />
        </div>

        <div className="flex space-x-4">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={loading}
            icon={<SaveIcon size={20} />}
          >
            Set Budget
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default BudgetSetupModal
