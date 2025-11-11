import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import { groupService } from '../../services/groups'
import { useNotification } from '../../context/NotificationContext'
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  FilterIcon,
  CalendarIcon,
  UsersIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/input'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const GroupExpenses = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    dateRange: 'all',
    member: 'all'
  })
  const { showError } = useNotification()

  useEffect(() => {
    fetchGroupExpenses()
  }, [id, filters])

  const fetchGroupExpenses = async () => {
    try {
      setLoading(true)
      const [groupData, expensesData] = await Promise.all([
        groupService.getGroup(id),
        groupService.getGroupExpenses(id, filters) // ✅ FIXED: Correct API call
      ])
      
      setGroup(groupData)
      setExpenses(expensesData.expenses || expensesData || [])
    } catch (error) {
      showError('Failed to load group expenses')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const getSplitTypeColor = (splitType) => {
    switch (splitType) {
      case 'equal':
        return 'primary'
      case 'percentage':
        return 'secondary'
      case 'amount':
        return 'accent'
      case 'shares':
        return 'warning'
      default:
        return 'default'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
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
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowLeftIcon size={16} />}
            onClick={() => navigate(`/groups/${id}`)}
          >
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {group?.name} Expenses
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {expenses.length} expense{expenses.length !== 1 ? 's' : ''} • {CURRENCY_SYMBOL}{expenses.reduce((sum, e) => sum + (e.amount || 0), 0).toLocaleString('en-IN')} total
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          icon={<PlusIcon size={20} />}
          onClick={() => navigate(`/groups/${id}/add-expense`)}
        >
          Add Expense
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="p-6">
          <div className="flex items-center mb-4">
            <FilterIcon size={20} className="mr-2 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold">Filters</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
            
            <select
              value={filters.dateRange}
              onChange={(e) => handleFilterChange('dateRange', e.target.value)}
              className="px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
            >
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
            </select>
            
            {/* ✅ FIXED: Member filter shows active members only */}
            <select
              value={filters.member}
              onChange={(e) => handleFilterChange('member', e.target.value)}
              className="px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
            >
              <option value="all">All Members</option>
              {group?.members?.filter(m => m.isActive).map(member => (
                <option key={member.userId || member._id} value={member.userId || member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
        </Card>
      </motion.div>

      {/* Expenses List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {expenses.length > 0 ? (
          expenses.map((expense, index) => (
            <motion.div
              key={expense._id || expense.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" hover>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  {/* Expense Info */}
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-white font-semibold">
                      {expense.category?.charAt(0) || expense.description?.charAt(0) || '?'}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {expense.description}
                        </h3>
                        <Badge 
                          variant={getSplitTypeColor(expense.splitType)}
                          size="sm"
                        >
                          {expense.splitType}
                        </Badge>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center">
                          <CalendarIcon size={14} className="mr-1" />
                          {new Date(expense.date).toLocaleDateString('en-IN')}
                        </span>
                        <span className="flex items-center">
                          <UsersIcon size={14} className="mr-1" />
                          Paid by {expense.paidBy?.name || expense.paidBy}
                        </span>
                        <span>{expense.category}</span>
                      </div>
                    </div>
                  </div>

                  {/* Amount and Split Info */}
                  <div className="text-left sm:text-right">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {CURRENCY_SYMBOL}{expense.amount?.toLocaleString('en-IN')}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Split between {expense.splitDetails?.length || 0} member{(expense.splitDetails?.length || 0) !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>

                {/* ✅ FIXED: Split Details Display */}
                {expense.splitDetails && expense.splitDetails.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {expense.splitDetails.map((split, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {split.name || split.memberName}
                          </span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {CURRENCY_SYMBOL}{split.owedAmount?.toLocaleString('en-IN') || split.amount?.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-12"
          >
            <PlusIcon size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No expenses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {filters.search || filters.dateRange !== 'all' || filters.member !== 'all'
                ? 'Try adjusting your filters to see more expenses.'
                : 'Start adding expenses to track group spending.'
              }
            </p>
            <Button
              variant="primary"
              icon={<PlusIcon size={20} />}
              onClick={() => navigate(`/groups/${id}/add-expense`)}
            >
              Add First Expense
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export default GroupExpenses
