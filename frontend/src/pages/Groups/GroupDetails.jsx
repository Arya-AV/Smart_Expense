import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import { groupService } from '../../services/groups'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../context/NotificationContext'
import { 
  ArrowLeftIcon, 
  UsersIcon, 
  PlusIcon,
  CalculatorIcon,
  CheckCircleIcon,
  TrashIcon,
  WalletIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const GroupDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [group, setGroup] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [userPaidAmount, setUserPaidAmount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const { showError, showSuccess, showInfo } = useNotification()

  useEffect(() => {
    if (!id || id === 'undefined' || id === 'null') {
      showError('Invalid group ID')
      navigate('/groups')
      return
    }
    fetchGroupDetails()
  }, [id, navigate])

  const fetchGroupDetails = async () => {
    try {
      setLoading(true)
      
      const groupData = await groupService.getGroup(id)
      setGroup(groupData)

      // Fetch expenses and calculate totals
      try {
        const expensesData = await groupService.getGroupExpenses(id)
        const expensesList = expensesData.expenses || expensesData || []
        setExpenses(expensesList)
        
        // ✅ FIXED: Calculate actual totals from expenses
        const totalAmount = expensesList.reduce((sum, expense) => sum + (expense.amount || 0), 0)
        const totalCount = expensesList.length
        
        // ✅ FIXED: Calculate how much current user has paid
        const userPaid = expensesList
          .filter(expense => {
            const paidById = expense.paidBy?.userId || expense.paidBy
            const currentUserId = user?._id || user?.id
            return paidById === currentUserId
          })
          .reduce((sum, expense) => sum + (expense.amount || 0), 0)
        
        setUserPaidAmount(userPaid)
        
        // Update group with calculated totals
        setGroup(prevGroup => ({
          ...prevGroup,
          totalAmount: totalAmount,
          totalExpenses: totalCount
        }))
        
      } catch (expenseError) {
        console.log('ℹ️ No expenses yet:', expenseError.message)
        setExpenses([])
        setUserPaidAmount(0)
      }

    } catch (error) {
      console.error('❌ Failed to load group details:', error)
      showError('Failed to load group details')
      navigate('/groups')
    } finally {
      setLoading(false)
    }
  }

  // ✅ NEW: Delete group functionality
  const handleDeleteGroup = async () => {
    if (!window.confirm(`Are you sure you want to delete "${group.name}"? This action cannot be undone.`)) {
      return
    }

    try {
      setDeleteLoading(true)
      await groupService.deleteGroup(id)
      showSuccess('Group deleted successfully')
      navigate('/groups')
    } catch (error) {
      showError('Failed to delete group. You might not have permission.')
    } finally {
      setDeleteLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading group details...</p>
        </div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Group not found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">The group you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => navigate('/groups')}>Back to Groups</Button>
        </div>
      </div>
    )
  }

  // ✅ FIXED: Calculate proper member counts
  const activeMembers = group.members?.filter(m => m.isActive) || []
  const totalMemberCount = activeMembers.length
  const totalAmount = group.totalAmount || expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0)
  const totalExpenseCount = group.totalExpenses || expenses.length
  const isAdmin = group.adminId === (user?._id || user?.id)

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeftIcon size={16} />}
              onClick={() => navigate('/groups')}
            >
              Back
            </Button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                {group.name}
              </h1>
              <div className="flex items-center space-x-4 mt-2 flex-wrap gap-2">
                <Badge variant="primary">{group.groupType}</Badge>
                {isAdmin && <Badge variant="secondary">Admin</Badge>}
                <span className="flex items-center text-gray-600 dark:text-gray-400">
                  <UsersIcon size={16} className="mr-1" />
                  {totalMemberCount} member{totalMemberCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex space-x-2">
            {/* ✅ FIXED: Replaced Settings with Delete Group */}
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                icon={<TrashIcon size={16} />}
                onClick={handleDeleteGroup}
                loading={deleteLoading}
                className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
              >
                Delete Group
              </Button>
            )}
            <Button
              variant="primary"
              icon={<PlusIcon size={20} />}
              onClick={() => navigate(`/groups/${id}/add-expense`)}
            >
              Add Expense
            </Button>
          </div>
        </motion.div>

        {/* Group Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-green-500 text-white">
                  <CalculatorIcon size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">Total Expenses</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                    {CURRENCY_SYMBOL}{totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-blue-500 text-white">
                  <CheckCircleIcon size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Bills</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                    {totalExpenseCount}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* ✅ FIXED: Replaced "Per Person" with "You Paid" */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-orange-500 text-white">
                  <WalletIcon size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-300">You Paid</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    {CURRENCY_SYMBOL}{userPaidAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Recent Expenses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Recent Expenses</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/groups/${id}/expenses`)}
              >
                View All
              </Button>
            </div>

            {expenses && expenses.length > 0 ? (
              <div className="space-y-4">
                {expenses.slice(0, 5).map((expense, index) => (
                  <motion.div
                    key={expense._id || expense.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-white font-semibold">
                        {expense.category?.charAt(0) || expense.description?.charAt(0) || '?'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {expense.description}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Paid by {expense.paidBy?.name || expense.paidBy} • {new Date(expense.date).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {CURRENCY_SYMBOL}{expense.amount?.toLocaleString('en-IN')}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {expense.splitType}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <PlusIcon size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 dark:text-gray-400 mb-4">No expenses yet</p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/groups/${id}/add-expense`)}
                >
                  Add First Expense
                </Button>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default GroupDetail
