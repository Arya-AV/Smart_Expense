import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { expenseService } from '../../services/expenses'
import { useNotification } from '../../context/NotificationContext'
import { XIcon } from 'lucide-react'
import Modal from '../ui/Modal'
import ExpenseForm from '../forms/ExpenseForm'

const AddExpenseModal = ({ isOpen, onClose, onExpenseAdded }) => {
  const [loading, setLoading] = useState(false)
  const { showSuccess, showError } = useNotification()

  const handleSubmit = async (expenseData) => {
    try {
      setLoading(true)
      const newExpense = await expenseService.createExpense(expenseData)
      
      showSuccess('Expense added successfully!')
      onExpenseAdded?.(newExpense)
      onClose()
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to add expense')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Expense"
      maxWidth="2xl"
    >
      <ExpenseForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        loading={loading}
      />
    </Modal>
  )
}

export default AddExpenseModal
