import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import { expenseService } from '../../services/expenses'
import { useNotification } from '../../context/NotificationContext'
import { 
  ArrowLeftIcon, 
  EditIcon, 
  TrashIcon,
  CalendarIcon,
  MapPinIcon,
  CreditCardIcon,
  TagIcon,
  ImageIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const ExpenseDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [expense, setExpense] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const { showSuccess, showError } = useNotification()

  useEffect(() => {
    fetchExpenseDetails()
  }, [id])

  const fetchExpenseDetails = async () => {
    try {
      setLoading(true)
      const data = await expenseService.getExpense(id)
      setExpense(data)
    } catch (error) {
      showError('Failed to load expense details')
      navigate('/expenses')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteExpense = async () => {
    try {
      await expenseService.deleteExpense(id)
      showSuccess('Expense deleted successfully')
      navigate('/expenses')
    } catch (error) {
      showError('Failed to delete expense')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!expense) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Expense not found
        </h2>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/expenses')}
        >
          Back to Expenses
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowLeftIcon size={16} />}
            onClick={() => navigate('/expenses')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Expense Details
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {new Date(expense.date).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
        </div>

        <div className="flex space-x-3">
          <Button
            variant="outline"
            icon={<EditIcon size={20} />}
            onClick={() => navigate(`/expenses/edit/${expense.id}`)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            icon={<TrashIcon size={20} />}
            onClick={() => setShowDeleteModal(true)}
            className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
          >
            Delete
          </Button>
        </div>
      </motion.div>

      {/* Main Expense Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="p-8 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-200 dark:border-primary-700">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
              {expense.category?.charAt(0)}
            </div>
            
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {CURRENCY_SYMBOL}{expense.amount?.toLocaleString('en-IN')}
            </h2>
            
            <p className="text-xl text-gray-700 dark:text-gray-300 mb-4">
              {expense.description}
            </p>
            
            <Badge variant="primary" size="lg">
              {expense.category}
            </Badge>
          </div>
        </Card>
      </motion.div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Transaction Details */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Transaction Details</h3>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                  <CalendarIcon size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(expense.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                  <CreditCardIcon size={20} className="text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Payment Method</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {expense.paymentMethod}
                  </p>
                </div>
              </div>

              {expense.location && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                    <MapPinIcon size={20} className="text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {expense.location}
                    </p>
                  </div>
                </div>
              )}

              {expense.tags && expense.tags.length > 0 && (
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                    <TagIcon size={20} className="text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tags</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {expense.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" size="sm">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Additional Information</h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Created</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {new Date(expense.createdAt).toLocaleString('en-IN')}
                </p>
              </div>

              {expense.updatedAt !== expense.createdAt && (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Last Updated</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(expense.updatedAt).toLocaleString('en-IN')}
                  </p>
                </div>
              )}

              {expense.isRecurring && (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Recurring</p>
                  <Badge variant="secondary" size="sm">
                    {expense.recurringType} • Next: {new Date(expense.nextRecurrence).toLocaleDateString('en-IN')}
                  </Badge>
                </div>
              )}

              {expense.groupId && (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Group Expense</p>
                  <Badge variant="accent" size="sm">
                    {expense.groupName}
                  </Badge>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Receipt */}
      {expense.receiptUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <ImageIcon size={20} className="mr-2" />
              Receipt
            </h3>
            
            <div className="flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <img
                src={expense.receiptUrl}
                alt="Expense Receipt"
                className="max-w-full h-auto rounded-lg shadow-lg"
                style={{ maxHeight: '400px' }}
              />
            </div>
          </Card>
        </motion.div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Delete Expense
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete this expense? This action cannot be undone.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                fullWidth
                onClick={handleDeleteExpense}
                icon={<TrashIcon size={16} />}
              >
                Delete
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ExpenseDetails
