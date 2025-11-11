import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useNotification } from '../../context/NotificationContext'
import { expenseService } from '../../services/expenses'
import { 
  PlusIcon, 
  SearchIcon, 
  FilterIcon,
  EditIcon,
  TrashIcon,
  MicIcon,
  WalletIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/input'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import { EXPENSE_CATEGORIES, CURRENCY_SYMBOL } from '../../utils/constants'

const ExpenseList = () => {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const { showSuccess, showError } = useNotification()

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
  try {
    setLoading(true)
    const response = await expenseService.getExpenses()
    
    console.log('✅ API Response:', response) // Debug log
    
    // Handle different possible response structures safely
    let expensesList = []
    
    if (response?.expenses) {
      // Direct expenses property
      expensesList = response.expenses
    } else if (response?.data?.expenses) {
      // Nested in data property
      expensesList = response.data.expenses
    } else if (Array.isArray(response)) {
      // Direct array response
      expensesList = response
    } else if (response?.data && Array.isArray(response.data)) {
      // Array nested in data
      expensesList = response.data
    } else {
      console.warn('Unexpected response format:', response)
      expensesList = []
    }
    
    setExpenses(expensesList || [])
    console.log(`✅ Loaded ${expensesList.length} expenses`)
    
  } catch (error) {
    console.error('❌ Fetch expenses error:', error.response?.data || error.message)
    setExpenses([])
    
    // Show user-friendly error messages
    if (error.response?.status === 401) {
      showError('Please login again')
    } else if (error.response?.status === 500) {
      showError('Server error - please try again later')
    } else {
      showError('Failed to load expenses')
    }
  } finally {
    setLoading(false)
  }
}


  const handleDeleteExpense = async () => {
    try {
      await expenseService.deleteExpense(selectedExpense.id)
      setExpenses(expenses.filter(exp => exp.id !== selectedExpense.id))
      showSuccess('Expense deleted successfully')
      setShowDeleteModal(false)
      setSelectedExpense(null)
    } catch (error) {
      showError('Failed to delete expense')
    }
  }

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.category?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === '' || expense.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            {expenses.length > 0 
              ? `Manage your ${expenses.length} expense${expenses.length !== 1 ? 's' : ''}`
              : 'Start tracking your expenses'
            }
          </p>
        </div>
        <div className="flex flex-col xs:flex-row space-y-2 xs:space-y-0 xs:space-x-3">
          <Button
            as={Link}
            to="/expenses/add?voice=true"
            variant="outline"
            size="sm"
            icon={<MicIcon size={18} />}
            className="w-full xs:w-auto"
          >
            Voice Add
          </Button>
          <Button
            as={Link}
            to="/expenses/add"
            variant="primary"
            size="sm"
            icon={<PlusIcon size={18} />}
            className="w-full xs:w-auto"
          >
            Add Expense
          </Button>
        </div>
      </motion.div>

      {/* Show empty state if no expenses */}
      {expenses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-8">
            <EmptyState
              icon={WalletIcon}
              title="No Expenses Yet"
              description="Start your expense tracking journey! Add your first expense using voice input or manual entry."
              actionLabel="Add Your First Expense"
              actionLink="/expenses/add"
            />
            
            {/* Quick Add Options */}
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-center mb-4">Quick Start Options</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
                <Link to="/expenses/add?voice=true">
                  <Button variant="outline" className="w-full" icon={<MicIcon size={18} />}>
                    Try Voice Input
                  </Button>
                </Link>
                <Link to="/expenses/add">
                  <Button variant="secondary" className="w-full" icon={<PlusIcon size={18} />}>
                    Manual Entry
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </motion.div>
      ) : (
        <>
          {/* Filters - Only show if there are expenses */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6">
              <div className="space-y-4">
                <Input
                  placeholder="Search expenses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  icon={<SearchIcon size={20} />}
                  className="max-w-md"
                />

                <div className="flex flex-wrap gap-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center mr-4">
                    <FilterIcon size={16} className="mr-2" />
                    Categories:
                  </span>
                  <Button
                    variant={categoryFilter === '' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setCategoryFilter('')}
                  >
                    All
                  </Button>
                  {EXPENSE_CATEGORIES.slice(0, 6).map(category => (
                    <Button
                      key={category}
                      variant={categoryFilter === category ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => setCategoryFilter(category === categoryFilter ? '' : category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Expense List */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <AnimatePresence>
              {filteredExpenses.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Card className="p-8">
                    <EmptyState
                      icon={SearchIcon}
                      title="No matching expenses"
                      description="Try adjusting your search or filter criteria"
                      actionLabel="Clear Filters"
                      onAction={() => {
                        setSearchTerm('')
                        setCategoryFilter('')
                      }}
                    />
                  </Card>
                </motion.div>
              ) : (
                filteredExpenses.map((expense, index) => (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="p-6 hover:shadow-lg transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 min-w-0 flex-1">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {expense.category?.charAt(0) || 'E'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                              {expense.description}
                            </h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                              <span className="font-medium text-primary-600 dark:text-primary-400">
                                {expense.category}
                              </span>
                              <span>{formatDate(expense.date)}</span>
                              <span className="hidden sm:inline">{expense.paymentMethod}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                              {CURRENCY_SYMBOL}{expense.amount?.toLocaleString('en-IN')}
                            </div>
                            {expense.location && (
                              <div className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">
                                📍 {expense.location}
                              </div>
                            )}
                          </div>

                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<EditIcon size={16} />}
                              onClick={() => window.location.href = `/expenses/edit/${expense.id}`}
                            >
                              <span className="hidden sm:inline">Edit</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<TrashIcon size={16} />}
                              onClick={() => {
                                setSelectedExpense(expense)
                                setShowDeleteModal(true)
                              }}
                              className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                            >
                              <span className="hidden sm:inline">Delete</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedExpense(null)
        }}
        title="Delete Expense"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false)
                setSelectedExpense(null)
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteExpense}
              icon={<TrashIcon size={16} />}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          Are you sure you want to delete this expense? This action cannot be undone.
        </p>
        {selectedExpense && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="font-semibold text-gray-900 dark:text-white">
              {selectedExpense.description}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {CURRENCY_SYMBOL}{selectedExpense.amount?.toLocaleString('en-IN')} • {selectedExpense.category}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ExpenseList
