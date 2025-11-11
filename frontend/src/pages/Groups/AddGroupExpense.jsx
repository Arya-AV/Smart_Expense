import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import { groupService } from '../../services/groups'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../context/NotificationContext'
import { 
  ArrowLeftIcon, PlusIcon, CalendarIcon, TagIcon, UsersIcon, 
  DollarSignIcon, SendIcon, Calculator
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/input'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { CURRENCY_SYMBOL, EXPENSE_CATEGORIES } from '../../utils/constants'

const SPLIT_TYPES = [
  { value: 'equal', label: 'Split Equally', icon: '=', color: 'green' },
  { value: 'percentage', label: 'By Percentage', icon: '%', color: 'blue' },
  { value: 'amount', label: 'By Amount', icon: '₹', color: 'purple' }
]

const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Net Banking', 'Others']

const AddGroupExpense = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showSuccess, showError, showInfo } = useNotification()
  
  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sendEmailNotifications, setSendEmailNotifications] = useState(true)
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: 'Food & Dining',
    date: new Date().toISOString().split('T')[0],
    paidBy: '',
    paymentMethod: 'UPI',
    splitType: 'equal',
    notes: ''
  })
  const [splitDetails, setSplitDetails] = useState([])
  const [errors, setErrors] = useState({})

  // ✅ FIXED: Add validation for group ID
  useEffect(() => {
    console.log('🔍 Component mounted with group ID:', id)
    if (!id || id === 'undefined' || id === 'null') {
      showError('Invalid group ID')
      navigate('/groups')
      return
    }
    fetchGroupDetails()
  }, [id])

  useEffect(() => {
    if (group?.members) {
      console.log('👥 Initializing split details with members:', group.members.length)
      initializeSplitDetails()
    }
  }, [group])

  useEffect(() => {
    if (formData.amount && splitDetails.length > 0) {
      calculateSplitsDebounced()
    }
  }, [formData.amount, formData.splitType])

  const calculateSplitsDebounced = () => {
    setTimeout(() => {
      calculateSplits()
    }, 0)
  }

  const fetchGroupDetails = async () => {
    try {
      console.log('🔍 Fetching group details for ID:', id)
      const groupData = await groupService.getGroup(id)
      console.log('📥 Group data received:', groupData)
      
      if (!groupData) {
        throw new Error('No group data received')
      }
      
      setGroup(groupData)
      
      const allMembers = groupData.members || []
      console.log('👥 All members in group:', allMembers.length)
      
      if (allMembers.length > 0) {
        // Find current user in group or use first member as default payer
        const currentUserInGroup = allMembers.find(m => 
          (m.userId && m.userId === user?._id) || (m.email === user?.email)
        )
        const activeMembers = allMembers.filter(m => m.isActive)
        
        const defaultPayer = currentUserInGroup || activeMembers[0] || allMembers[0]
        console.log('💰 Default payer set to:', defaultPayer.name)
        
        setFormData(prev => ({
          ...prev,
          paidBy: defaultPayer.userId || defaultPayer._id
        }))
      }
      
    } catch (error) {
      console.error('❌ Error fetching group details:', error)
      showError('Failed to load group details')
      navigate('/groups')
    }
  }

  const initializeSplitDetails = () => {
    if (!group?.members) return

    const allMembers = group.members
    console.log('🔄 Initializing split details for members:', allMembers.map(m => m.name))
    
    if (allMembers.length === 0) {
      showError('No members found in this group.')
      return
    }

    const initialSplits = allMembers.map(member => ({
      userId: member.userId || member._id,
      name: member.name,
      email: member.email,
      amount: 0,
      percentage: 100 / allMembers.length,
      selected: true, // All members selected by default
      owedAmount: 0,
      isActive: member.isActive
    }))
    
    console.log('✅ Split details initialized:', initialSplits.length, 'members')
    setSplitDetails(initialSplits)
  }

  // ✅ FIXED: Perfect equal division with proper rounding
  const divideEqually = (total, selectedMembersCount) => {
    const totalCents = Math.round(total * 100)
    const baseCents = Math.floor(totalCents / selectedMembersCount)
    const remainderCents = totalCents % selectedMembersCount
    
    const amounts = Array(selectedMembersCount).fill(baseCents / 100)
    
    // Distribute remainder cents to first few people
    for (let i = 0; i < remainderCents; i++) {
      amounts[i] += 0.01
    }
    
    return amounts.map(amt => parseFloat(amt.toFixed(2)))
  }

  const calculateSplits = () => {
    const totalAmount = parseFloat(formData.amount) || 0
    const selectedMembers = splitDetails.filter(s => s.selected)
    
    console.log('🔢 Calculating splits:', {
      totalAmount,
      selectedMembersCount: selectedMembers.length,
      splitType: formData.splitType
    })
    
    if (totalAmount <= 0 || selectedMembers.length === 0) {
      setSplitDetails(prev => prev.map(split => ({ ...split, owedAmount: 0 })))
      return
    }

    let updatedSplits = [...splitDetails]
    
    switch (formData.splitType) {
      case 'equal':
        // ✅ FIXED: Use perfect equal division
        const equalAmounts = divideEqually(totalAmount, selectedMembers.length)
        let equalIndex = 0
        
        updatedSplits = splitDetails.map(split => {
          if (!split.selected) return { ...split, owedAmount: 0 }
          const owedAmount = equalAmounts[equalIndex++]
          return { ...split, owedAmount }
        })
        break
        
      case 'percentage':
        updatedSplits = splitDetails.map(split => {
          if (!split.selected) return { ...split, owedAmount: 0 }
          const owedAmount = (totalAmount * (split.percentage || 0)) / 100
          return { ...split, owedAmount: parseFloat(owedAmount.toFixed(2)) }
        })
        break
        
      case 'amount':
        updatedSplits = splitDetails.map(split => {
          if (!split.selected) return { ...split, owedAmount: 0 }
          return { ...split, owedAmount: parseFloat((split.amount || 0).toFixed(2)) }
        })
        break
    }

    console.log('✅ Splits calculated:', updatedSplits.map(s => ({ name: s.name, owedAmount: s.owedAmount })))
    setSplitDetails(updatedSplits)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleSplitChange = (index, field, value) => {
    const newSplits = [...splitDetails]
    newSplits[index][field] = parseFloat(value) || 0
    setSplitDetails(newSplits)
    
    setTimeout(() => {
      calculateSplits()
    }, 0)
  }

  const toggleMemberSelection = (index) => {
    const newSplits = [...splitDetails]
    newSplits[index].selected = !newSplits[index].selected
    
    const stillSelected = newSplits.filter(s => s.selected)
    if (stillSelected.length === 0) {
      showError('At least one member must be selected')
      return
    }
    
    setSplitDetails(newSplits)
    
    setTimeout(() => {
      calculateSplits()
    }, 0)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    if (!formData.paidBy) {
      newErrors.paidBy = 'Please select who paid'
    }

    const selectedSplits = splitDetails.filter(s => s.selected)
    if (selectedSplits.length === 0) {
      newErrors.splits = 'At least one member must be selected'
    }

    const totalAmount = parseFloat(formData.amount) || 0
    const totalOwedAmount = selectedSplits.reduce((sum, s) => sum + (s.owedAmount || 0), 0)
    
    if (formData.splitType === 'percentage') {
      const totalPercentage = selectedSplits.reduce((sum, s) => sum + (s.percentage || 0), 0)
      if (Math.abs(totalPercentage - 100) > 0.01) {
        newErrors.splits = 'Total percentage must equal 100%'
      }
    } else if (formData.splitType === 'amount') {
      if (Math.abs(totalOwedAmount - totalAmount) > 0.01) {
        newErrors.splits = 'Total split amount must equal expense amount'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const calculateFinalSplits = () => {
    return splitDetails
      .filter(s => s.selected)
      .map(split => ({
        userId: split.userId,
        name: split.name,
        email: split.email,
        owedAmount: split.owedAmount,
        amount: split.amount,
        percentage: split.percentage,
        isPaid: split.userId === formData.paidBy
      }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    console.log('🚀 Form submission started')

    if (!validateForm()) {
      showError('Please fix the errors and try again')
      return
    }

    // ✅ FIXED: Additional validation for group ID
    if (!id || id === 'undefined') {
      showError('Invalid group ID. Please try again.')
      navigate('/groups')
      return
    }

    try {
      setLoading(true)

      const paidByMember = group.members.find(m => 
        (m.userId === formData.paidBy) || (m._id === formData.paidBy)
      )

      if (!paidByMember) {
        throw new Error('Invalid payer selected')
      }
      
      const finalSplits = calculateFinalSplits()
      
      const expenseData = {
        amount: parseFloat(formData.amount),
        description: formData.description.trim(),
        category: formData.category,
        date: formData.date,
        paidBy: {
          userId: formData.paidBy,
          name: paidByMember.name,
          email: paidByMember.email
        },
        paymentMethod: formData.paymentMethod,
        splitType: formData.splitType,
        splitDetails: finalSplits,
        notes: formData.notes.trim(),
        currency: CURRENCY_SYMBOL,
        sendNotifications: sendEmailNotifications
      }

      console.log('🚀 Submitting expense data:', {
        ...expenseData,
        splitDetailsCount: finalSplits.length,
        totalAmount: expenseData.amount,
        emailNotifications: sendEmailNotifications
      })
      console.log('🚀 Group ID:', id)

      const result = await groupService.addGroupExpense(id, expenseData)
      
      console.log('✅ Expense created successfully:', result)

      // ✅ FIXED: Better success message handling
      if (sendEmailNotifications) {
        const emailResults = result.emailResults || result.data?.emailResults
        if (emailResults) {
          const sentCount = emailResults.sent || 0
          const totalCount = emailResults.total || finalSplits.filter(s => s.userId !== formData.paidBy).length
          
          if (sentCount > 0) {
            showSuccess(`Expense added successfully! ${sentCount}/${totalCount} email notifications sent.`)
          } else {
            showInfo(`Expense added successfully! Email notifications failed to send.`)
          }
        } else {
          showSuccess('Expense added successfully!')
        }
      } else {
        showSuccess('Group expense added successfully!')
      }
      
      navigate(`/groups/${id}`)

    } catch (error) {
      console.error('❌ Submit error:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add group expense'
      showError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading group details...</p>
        </div>
      </div>
    )
  }

  const allMembers = group.members || []
  const selectedSplits = splitDetails.filter(s => s.selected)
  const totalAmount = parseFloat(formData.amount) || 0
  const totalOwedAmount = selectedSplits.reduce((sum, s) => sum + (s.owedAmount || 0), 0)
  const selectedSplitType = SPLIT_TYPES.find(type => type.value === formData.splitType)

  if (allMembers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Members</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">This group has no members.</p>
          <Button onClick={() => navigate('/groups')}>Back to Groups</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4"
        >
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowLeftIcon size={16} />}
            onClick={() => navigate(`/groups/${id}`)}
          >
            Back
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Add Group Expense
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Add an expense for {group.name} ({allMembers.length} total members)
            </p>
            <p className="text-xs text-gray-500">Group ID: {id}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Expense Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <TagIcon size={20} className="mr-2" />
                Expense Details
              </h2>

              <div className="space-y-4">
                <Input
                  label="Amount *"
                  type="number"
                  step="0.01"
                  min="0"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="1000"
                  icon={<DollarSignIcon size={20} />}
                  error={errors.amount}
                  required
                />

                <Input
                  label="Description *"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="What was this expense for?"
                  error={errors.description}
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
                  >
                    {EXPENSE_CATEGORIES.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  icon={<CalendarIcon size={20} />}
                  required
                />

                {/* ✅ FIXED: Paid By dropdown with ALL members */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Paid By *
                  </label>
                  <select
                    name="paidBy"
                    value={formData.paidBy}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
                  >
                    <option value="">Select member</option>
                    {allMembers.map(member => (
                      <option key={member.userId || member._id} value={member.userId || member._id}>
                        {member.name} ({member.email}){!member.isActive ? ' - Pending' : ''}
                      </option>
                    ))}
                  </select>
                  {errors.paidBy && (
                    <p className="mt-2 text-sm text-red-500">{errors.paidBy}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none"
                  >
                    {PAYMENT_METHODS.map(method => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Email Notification Toggle */}
                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div>
                    <label className="text-sm font-medium text-blue-700 dark:text-blue-300">
                      Send Email Notifications
                    </label>
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Notify members about their share via email
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={sendEmailNotifications}
                    onChange={(e) => setSendEmailNotifications(e.target.checked)}
                    className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Middle Column - Split Configuration */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Calculator size={20} className="mr-2" />
                Split Configuration
              </h2>

              {/* Split Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Split Type
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {SPLIT_TYPES.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, splitType: type.value }))
                        if (type.value === 'percentage') {
                          const equalPercentage = selectedSplits.length > 0 ? 100 / selectedSplits.length : 0
                          setSplitDetails(prev => prev.map(s => ({ 
                            ...s, 
                            percentage: s.selected ? equalPercentage : 0 
                          })))
                        }
                      }}
                      className={`p-3 rounded-xl border-2 text-sm font-medium transition-all flex items-center justify-between ${
                        formData.splitType === type.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-600 dark:text-gray-400'
                      }`}
                    >
                      <span className="flex items-center">
                        <span className="text-lg mr-3 w-6 text-center">{type.icon}</span>
                        {type.label}
                      </span>
                      {formData.splitType === type.value && (
                        <Badge variant="primary" size="xs">Active</Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* ✅ SHOW ALL MEMBERS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Select Members ({allMembers.length} total)
                  </h3>
                  <Badge variant="secondary">{selectedSplits.length} selected</Badge>
                </div>

                {splitDetails.map((split, index) => (
                  <motion.div
                    key={split.userId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      split.selected
                        ? 'border-primary-200 bg-primary-50 dark:bg-primary-900/10 dark:border-primary-800'
                        : 'border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={split.selected}
                          onChange={() => toggleMemberSelection(index)}
                          className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {split.name}
                            {split.userId === formData.paidBy && (
                              <Badge variant="success" size="xs" className="ml-2">Payer</Badge>
                            )}
                            {!split.isActive && (
                              <Badge variant="warning" size="xs" className="ml-2">Pending</Badge>
                            )}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {split.email}
                            {!split.isActive && " (hasn't joined yet)"}
                          </div>
                        </div>
                      </div>
                      
                      {split.selected && (
                        <div className="text-right">
                          <div className="font-semibold text-primary-600 dark:text-primary-400">
                            {CURRENCY_SYMBOL}{split.owedAmount?.toFixed(2) || '0.00'}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formData.splitType === 'percentage' && `${split.percentage?.toFixed(1) || 0}%`}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Input fields for non-equal splits */}
                    {split.selected && formData.splitType !== 'equal' && (
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          step={formData.splitType === 'percentage' ? '0.01' : '0.01'}
                          min="0"
                          value={split[formData.splitType] || ''}
                          onChange={(e) => handleSplitChange(index, formData.splitType, e.target.value)}
                          placeholder={
                            formData.splitType === 'percentage' ? '0.00' : '0.00'
                          }
                          className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:border-primary-500 focus:outline-none text-sm"
                        />
                        <span className="text-sm text-gray-500 dark:text-gray-400 min-w-[60px] text-center">
                          {formData.splitType === 'percentage' ? '%' : CURRENCY_SYMBOL}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {errors.splits && (
                <p className="mt-3 text-sm text-red-500">{errors.splits}</p>
              )}
            </Card>
          </motion.div>

          {/* Right Column - Live Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="space-y-6">
              {/* Live Split Preview */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <UsersIcon size={20} className="mr-2" />
                  Live Split Preview
                </h3>

                {totalAmount > 0 && selectedSplits.length > 0 ? (
                  <div className="space-y-4">
                    {/* Summary */}
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                          <div className="font-bold text-lg">{CURRENCY_SYMBOL}{totalAmount.toFixed(2)}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Split Type:</span>
                          <div className="font-medium">{selectedSplitType?.label}</div>
                        </div>
                      </div>
                    </div>

                    {/* Individual Split Details */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900 dark:text-white">Who Pays What:</h4>
                      <AnimatePresence>
                        {selectedSplits.map((split, index) => (
                          <motion.div
                            key={split.userId}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${
                                split.userId === formData.paidBy 
                                  ? 'bg-green-500' 
                                  : split.isActive 
                                  ? 'bg-blue-500'
                                  : 'bg-orange-500'
                              }`}></div>
                              <div>
                                <div className="font-medium text-sm text-gray-900 dark:text-white">
                                  {split.name}
                                  {split.userId === formData.paidBy && (
                                    <Badge variant="success" size="xs" className="ml-2">Paid</Badge>
                                  )}
                                  {!split.isActive && (
                                    <Badge variant="warning" size="xs" className="ml-2">Pending</Badge>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {split.email}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-primary-600 dark:text-primary-400">
                                {CURRENCY_SYMBOL}{split.owedAmount?.toFixed(2) || '0.00'}
                              </div>
                              {split.userId === formData.paidBy && (
                                <div className="text-xs text-green-600 dark:text-green-400">
                                  Already paid
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {/* ✅ FIXED: Validation check */}
                    <div className={`p-3 rounded-lg border ${
                      Math.abs(totalOwedAmount - totalAmount) < 0.01
                        ? 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800'
                        : 'border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800'
                    }`}>
                      <div className="flex items-center justify-between text-sm">
                        <span className={Math.abs(totalOwedAmount - totalAmount) < 0.01 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}>
                          Split Total:
                        </span>
                        <span className="font-bold">
                          {CURRENCY_SYMBOL}{totalOwedAmount.toFixed(2)}
                        </span>
                      </div>
                      {Math.abs(totalOwedAmount - totalAmount) < 0.01 ? (
                        <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                          ✓ Perfect split - amounts add up correctly
                        </div>
                      ) : (
                        <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                          Split total must equal expense amount: {CURRENCY_SYMBOL}{totalAmount.toFixed(2)}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Calculator size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Enter amount to see split calculations</p>
                  </div>
                )}
              </Card>

              {/* ✅ FIXED: Email Preview */}
              {sendEmailNotifications && selectedSplits.length > 0 && totalAmount > 0 && (
                <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                  <h3 className="text-lg font-semibold mb-4 flex items-center text-blue-700 dark:text-blue-300">
                    <SendIcon size={20} className="mr-2" />
                    Email Preview
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="text-blue-600 dark:text-blue-400">
                      📧 Emails will be sent to ALL participants (excluding payer)
                    </div>
                    <div className="text-green-600 dark:text-green-400">
                      ✓ {selectedSplits.filter(s => s.userId !== formData.paidBy).length} members will receive notifications
                    </div>
                    <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">Email Recipients:</div>
                      <div className="text-xs space-y-1">
                        {selectedSplits
                          .filter(s => s.userId !== formData.paidBy)
                          .map((split, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>{split.name} ({split.email})</span>
                              <span className="font-medium">{CURRENCY_SYMBOL}{split.owedAmount?.toFixed(2) || '0.00'}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </motion.div>
        </div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/groups/${id}`)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={<PlusIcon size={20} />}
            onClick={handleSubmit}
            disabled={loading || Math.abs(totalOwedAmount - totalAmount) >= 0.01}
            className="w-full sm:w-auto"
          >
            {loading ? 'Adding Expense...' : sendEmailNotifications ? 'Add Expense & Send Emails' : 'Add Expense'}
          </Button>
        </motion.div>
      </div>
    </div>
  )
}

export default AddGroupExpense
