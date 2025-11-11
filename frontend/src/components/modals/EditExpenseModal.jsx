import React, { useState } from 'react'
import { expenseService } from '../../services/expenses'
import { useNotification } from '../../context/NotificationContext'
import Modal from '../ui/Modal'
import ExpenseForm from '../forms/ExpenseForm'

const EditExpenseModal = ({ 
  isOpen, 
  onClose, 
  expense, 
  onExpenseUpdated 
}) => {
  const [loading, setLoading] = useState(false)
  const { showSuccess, showError } = useNotification()

  const handleSubmit = async (expenseData) => {
    try {
      setLoading(true)
      const updatedExpense = await expenseService.updateExpense(expense.id, expenseData)
      
      showSuccess('Expense updated successfully!')
      onExpenseUpdated?.(updatedExpense)
      onClose()
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to update expense')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Expense"
      maxWidth="2xl"
    >
      <ExpenseForm
        initialData={expense}
        onSubmit={handleSubmit}
        onCancel={onClose}
        loading={loading}
      />
    </Modal>
  )
}

export default EditExpenseModal
