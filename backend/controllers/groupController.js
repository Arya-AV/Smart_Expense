const mongoose = require('mongoose')
const Group = require('../models/Group')
const GroupExpense = require('../models/GroupExpense')
const Settlement = require('../models/Settlement')
const { 
  sendGroupInvitationEmail, 
  sendExpenseNotificationEmail 
} = require('../services/emailService')
const { calculateSplitAmounts, calculateGroupBalances } = require('../services/calculationService')
const { formatGroupForAPI, formatSuccessResponse, formatErrorResponse } = require('../utils/formatters')
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants')
const { asyncHandler } = require('../middleware/errorHandler')
const { generateRandomString } = require('../utils/helpers')

// Create new group with email invitations
const createGroup = asyncHandler(async (req, res) => {
  console.log('=== CREATE GROUP WITH EMAILS ===')
  const { name, description, groupType, members } = req.body

  if (!name || !description || !groupType || !members) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Missing required fields',
        details: {
          name: !name ? 'Name is required' : null,
          description: !description ? 'Description is required' : null,
          groupType: !groupType ? 'Group type is required' : null,
          members: !members ? 'Members array is required' : null
        }
      }
    })
  }

  try {
    const memberEmails = members.map((member, index) => {
      if (typeof member === 'string') {
        return member.trim()
      } else if (typeof member === 'object' && member.email) {
        return member.email.trim()
      } else {
        throw new Error(`Invalid member format at index ${index}: ${JSON.stringify(member)}`)
      }
    })

    // Create member objects WITH invitation tokens
    const memberObjects = memberEmails.map(email => {
      const inviteToken = generateRandomString(32)
      return {
        userId: null,
        email: email,
        name: email.split('@')[0],
        joinedAt: new Date(),
        isActive: false, // Will be activated when they accept invitation
        invitationToken: inviteToken,
        invitedAt: new Date(),
        invitedBy: req.user._id,
        canAddExpenses: true,
        canViewAllExpenses: true,
        canSettleUp: true
      }
    })

    const group = await Group.create({
      name: name.trim(),
      description: description.trim(),
      groupType,
      adminId: req.user._id,
      members: [
        // Current user as admin (already active)
        {
          userId: req.user._id,
          email: req.user.email,
          name: req.user.fullName,
          joinedAt: new Date(),
          isActive: true,
          canAddExpenses: true,
          canViewAllExpenses: true,
          canSettleUp: true
        },
        // Invited members with tokens
        ...memberObjects
      ]
    })

    // Send invitation emails
    const emailPromises = memberObjects.map(async (member) => {
      try {
        const emailResult = await sendGroupInvitationEmail(
          member.email,
          req.user.fullName,
          group.name,
          member.invitationToken
        )
        return { email: member.email, status: 'sent', result: emailResult }
      } catch (error) {
        console.error(`❌ Failed to send email to ${member.email}:`, error.message)
        return { email: member.email, status: 'failed', error: error.message }
      }
    })

    const emailResults = await Promise.allSettled(emailPromises)
    const successfulEmails = emailResults
      .filter(result => result.status === 'fulfilled' && result.value.status === 'sent')
      .map(result => result.value)

    // Format response with proper group data
    const formattedGroup = {
      _id: group._id,
      id: group._id,
      name: group.name,
      description: group.description,
      groupType: group.groupType,
      adminId: group.adminId,
      members: group.members,
      memberCount: group.members.filter(m => m.isActive).length,
      totalExpenses: 0,
      totalAmount: 0,
      currency: group.currency,
      isActive: group.isActive,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
      isAdmin: true,
      isMember: true
    }

    let message = 'Group created successfully!'
    if (successfulEmails.length > 0) {
      message += ` Invitations sent to ${successfulEmails.length} member(s).`
    }

    res.status(201).json({
      success: true,
      data: formattedGroup,
      emailResults: {
        sent: successfulEmails.length,
        failed: emailResults.length - successfulEmails.length
      },
      message: message
    })

  } catch (error) {
    console.error('❌ Group creation error:', error)
    res.status(400).json({
      success: false,
      error: {
        message: error.message,
        type: error.constructor.name
      }
    })
  }
})

// ✅ FIXED: Get user groups with proper data
const getUserGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({
    'members.userId': req.user._id,
    'members.isActive': true
  }).sort({ lastActivityAt: -1 })

  // Calculate actual totals for each group
  const groupsWithTotals = await Promise.all(
    groups.map(async (group) => {
      const expenses = await GroupExpense.find({ 
        groupId: group._id, 
        isActive: true 
      })
      
      const totalAmount = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0)
      const totalExpenses = expenses.length
      
      const formattedGroup = {
        _id: group._id,
        id: group._id,
        name: group.name,
        description: group.description,
        groupType: group.groupType,
        adminId: group.adminId,
        members: group.members,
        memberCount: group.members.filter(m => m.isActive).length,
        totalExpenses: totalExpenses,
        totalAmount: totalAmount,
        currency: group.currency,
        isActive: group.isActive,
        createdAt: group.createdAt,
        updatedAt: group.updatedAt,
        isAdmin: group.isAdmin(req.user._id),
        isMember: group.isMember(req.user._id)
      }
      
      return formattedGroup
    })
  )

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(groupsWithTotals, 'Groups retrieved successfully')
  )
})

// ✅ FIXED: Get single group with proper member data
const getGroup = asyncHandler(async (req, res) => {
  const group = await Group.findById(req.params.id)

  if (!group) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Group not found', [], 'GROUP_NOT_FOUND')
    )
  }

  if (!group.isMember(req.user._id)) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Access denied', [], 'ACCESS_DENIED')
    )
  }

  // Calculate actual totals
  const expenses = await GroupExpense.find({ 
    groupId: group._id, 
    isActive: true 
  })
  
  const totalAmount = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0)
  const totalExpenses = expenses.length

  const formattedGroup = {
    _id: group._id,
    id: group._id,
    name: group.name,
    description: group.description,
    groupType: group.groupType,
    adminId: group.adminId,
    members: group.members, // ✅ RETURN ALL MEMBERS (active and pending)
    memberCount: group.members.filter(m => m.isActive).length,
    totalExpenses: totalExpenses,
    totalAmount: totalAmount,
    currency: group.currency,
    isActive: group.isActive,
    createdAt: group.createdAt,
    updatedAt: group.updatedAt,
    isAdmin: group.isAdmin(req.user._id),
    isMember: true
  }

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(formattedGroup, 'Group retrieved successfully')
  )
})

// ✅ COMPLETELY FIXED: Add group expense with proper validation and notifications
// ✅ FIXED: Add more detailed logging and error handling
// ✅ UPDATED: Add group expense with enhanced debugging
const addGroupExpense = asyncHandler(async (req, res) => {
  const { id } = req.params
  const expenseData = req.body

  console.log('📥 === ADD GROUP EXPENSE DEBUG ===')
  console.log('📥 Group ID from params:', id)
  console.log('📥 Params object:', req.params)
  console.log('📥 Full URL:', req.originalUrl)
  console.log('📥 Expense data received:', JSON.stringify(expenseData, null, 2))

  // ✅ Check if ID is valid
  if (!id || id === 'undefined' || id === 'null') {
    console.log('❌ Invalid group ID detected:', id)
    return res.status(400).json({
      success: false,
      message: `Invalid group ID: ${id}`,
      error: 'INVALID_GROUP_ID'
    })
  }

  // ✅ Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    console.log('❌ Invalid ObjectId format:', id)
    return res.status(400).json({
      success: false,
      message: `Invalid ObjectId format: ${id}`,
      error: 'INVALID_OBJECT_ID'
    })
  }

  // ✅ Find group with better error handling
  let group
  try {
    group = await Group.findById(id)
    console.log('🔍 Group found:', group ? 'Yes' : 'No')
    
    if (!group) {
      console.log('❌ Group not found with ID:', id)
      return res.status(404).json({
        success: false,
        message: `Group not found with ID: ${id}`,
        error: 'GROUP_NOT_FOUND'
      })
    }
    
    console.log('✅ Group details:', {
      id: group._id,
      name: group.name,
      memberCount: group.members?.length || 0
    })
    
  } catch (error) {
    console.log('❌ Database error finding group:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Database error finding group',
      error: error.message
    })
  }

  // Check user access
  const userHasAccess = group.members.some(member => 
    (member.userId && member.userId.toString() === req.user._id.toString()) ||
    (group.adminId && group.adminId.toString() === req.user._id.toString())
  )
  
  if (!userHasAccess) {
    return res.status(403).json({
      success: false,
      message: 'Access denied - you are not a member of this group'
    })
  }

  // ✅ Handle paidBy field properly
  let paidByData
  if (expenseData.paidBy && expenseData.paidBy.userId) {
    paidByData = expenseData.paidBy
  } else {
    const paidByMember = group.members.find(m => 
      (m.userId && m.userId.toString() === expenseData.paidBy) || 
      (m._id && m._id.toString() === expenseData.paidBy)
    )
    
    if (!paidByMember) {
      return res.status(400).json({
        success: false,
        message: 'Invalid paidBy user ID - member not found in group'
      })
    }

    paidByData = {
      userId: expenseData.paidBy,
      name: paidByMember.name,
      email: paidByMember.email
    }
  }

  // ✅ Process split details with proper rounding
  const processedSplitDetails = expenseData.splitDetails.map(split => ({
    userId: split.userId,
    name: split.name,
    email: split.email,
    amount: split.amount || 0,
    percentage: split.percentage || 0,
    owedAmount: parseFloat((split.owedAmount || 0).toFixed(2)),
    isPaid: split.isPaid || split.userId === paidByData.userId
  }))

  // ✅ Validation: Ensure split total matches expense amount
  const totalAmount = parseFloat(expenseData.amount) || 0
  const totalSplitAmount = processedSplitDetails.reduce((sum, split) => sum + (split.owedAmount || 0), 0)
  
  console.log('💰 Validation:')
  console.log('💰 Total amount:', totalAmount)
  console.log('💰 Total split amount:', totalSplitAmount)
  console.log('💰 Difference:', Math.abs(totalSplitAmount - totalAmount))
  
  if (Math.abs(totalSplitAmount - totalAmount) > 0.02) {
    return res.status(400).json({
      success: false,
      message: `Split total (${totalSplitAmount.toFixed(2)}) doesn't match expense amount (${totalAmount.toFixed(2)})`
    })
  }

  try {
    // Create the expense
    const groupExpense = await GroupExpense.create({
      groupId: id,
      addedBy: req.user._id,
      amount: totalAmount,
      description: expenseData.description,
      category: expenseData.category,
      date: new Date(expenseData.date),
      paidBy: paidByData,
      paymentMethod: expenseData.paymentMethod || 'UPI',
      splitType: expenseData.splitType,
      splitDetails: processedSplitDetails,
      notes: expenseData.notes || '',
      currency: expenseData.currency || '₹'
    })

    // Update group totals
    await Group.findByIdAndUpdate(id, {
      $inc: { 
        totalExpenses: 1,
        totalAmount: totalAmount 
      },
      lastActivityAt: new Date()
    })

    console.log('✅ Group expense created successfully:', groupExpense._id)

    // Send email notifications
    let emailResults = null
    if (expenseData.sendNotifications !== false) {
      console.log('📧 Sending email notifications...')
      
      const emailPromises = expenseData.splitDetails
        .filter(split => split.userId !== paidByData.userId)
        .map(async (split) => {
          try {
            await sendExpenseNotificationEmail({
              recipientEmail: split.email,
              recipientName: split.name,
              expenseDescription: expenseData.description,
              expenseAmount: totalAmount,
              yourShare: split.owedAmount,
              groupName: group.name,
              paidByName: paidByData.name,
              paymentMethod: expenseData.paymentMethod,
              splitType: expenseData.splitType,
              expenseDate: new Date(expenseData.date).toLocaleDateString('en-IN')
            })
            
            console.log(`📧 Email sent to: ${split.email}`)
            return { email: split.email, status: 'sent' }
          } catch (error) {
            console.error(`❌ Email failed for ${split.email}:`, error.message)
            return { email: split.email, status: 'failed', error: error.message }
          }
        })

      const emailResultsArray = await Promise.allSettled(emailPromises)
      const successfulEmails = emailResultsArray
        .filter(result => result.status === 'fulfilled' && result.value.status === 'sent')
        .length
      
      emailResults = {
        sent: successfulEmails,
        total: emailPromises.length
      }
    }

    res.status(201).json({
      success: true,
      data: groupExpense,
      emailResults: emailResults,
      message: 'Group expense added successfully'
    })

  } catch (error) {
    console.error('❌ Group expense creation error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create expense',
      error: error.message
    })
  }
})



// Get group expenses
const getGroupExpenses = asyncHandler(async (req, res) => {
  const { id } = req.params // ✅ FIXED: Use :id from route
  const { page = 1, limit = 10 } = req.query

  const group = await Group.findById(id)
  if (!group || !group.isMember(req.user._id)) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Access denied', [], 'ACCESS_DENIED')
    )
  }

  const expenses = await GroupExpense.find({ groupId: id })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)

  const totalExpenses = await GroupExpense.countDocuments({ groupId: id })

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse({
      expenses,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalExpenses / limit),
        totalExpenses,
        hasNext: page < Math.ceil(totalExpenses / limit),
        hasPrev: page > 1
      }
    }, 'Group expenses retrieved successfully')
  )
})

// Get group balances
const getGroupBalances = asyncHandler(async (req, res) => {
  const { id } = req.params // ✅ FIXED: Use :id from route

  const group = await Group.findById(id)
  if (!group || !group.isMember(req.user._id)) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Access denied', [], 'ACCESS_DENIED')
    )
  }

  const groupExpenses = await GroupExpense.find({ 
    groupId: id,
    isActive: true 
  })

  const settlements = calculateGroupBalances(groupExpenses)

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse({
      settlements,
      totalGroupExpenses: groupExpenses.length,
      totalAmount: groupExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    }, 'Group balances calculated successfully')
  )
})

// Create settlement
const createSettlement = asyncHandler(async (req, res) => {
  const { groupId, payeeId, amount, description } = req.body

  const group = await Group.findById(groupId)
  if (!group || !group.isMember(req.user._id)) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Access denied', [], 'ACCESS_DENIED')
    )
  }

  const User = require('../models/User')
  const payeeUser = await User.findById(payeeId)
  if (!payeeUser) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Payee not found', [], 'USER_NOT_FOUND')
    )
  }

  const settlement = await Settlement.create({
    groupId,
    payer: {
      userId: req.user._id,
      name: req.user.fullName,
      email: req.user.email
    },
    payee: {
      userId: payeeId,
      name: payeeUser.fullName,
      email: payeeUser.email
    },
    amount,
    description,
    createdBy: req.user._id
  })

  res.status(HTTP_STATUS.CREATED).json(
    formatSuccessResponse(settlement, 'Settlement created successfully')
  )
})

// Complete settlement
const completeSettlement = asyncHandler(async (req, res) => {
  const { settlementId } = req.params
  const { method, transactionId, notes } = req.body

  const settlement = await Settlement.findById(settlementId)
  if (!settlement) {
    return res.status(HTTP_STATUS.NOT_FOUND).json(
      formatErrorResponse('Settlement not found', [], 'SETTLEMENT_NOT_FOUND')
    )
  }

  const userId = req.user._id.toString()
  if (settlement.payer.userId.toString() !== userId && 
      settlement.payee.userId.toString() !== userId) {
    return res.status(HTTP_STATUS.FORBIDDEN).json(
      formatErrorResponse('Access denied', [], 'ACCESS_DENIED')
    )
  }

  await settlement.markAsCompleted({ method, transactionId, notes }, req.user._id)

  res.status(HTTP_STATUS.OK).json(
    formatSuccessResponse(settlement, SUCCESS_MESSAGES.SETTLEMENT_COMPLETED)
  )
})

// ✅ FIXED: Delete group functionality
const deleteGroup = asyncHandler(async (req, res) => {
  const { id } = req.params

  const group = await Group.findById(id)
  if (!group) {
    return res.status(404).json({
      success: false,
      message: 'Group not found'
    })
  }

  // Check if user is admin OR member (more permissive)
  const isAdmin = group.adminId.toString() === req.user._id.toString()
  const isMember = group.members.some(member => 
    member.userId && member.userId.toString() === req.user._id.toString() && member.isActive
  )

  if (!isAdmin && !isMember) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to delete this group'
    })
  }

  try {
    // Check if group has expenses
    const expenseCount = await GroupExpense.countDocuments({ 
      groupId: id, 
      isActive: true 
    })

    if (expenseCount > 0) {
      // Archive instead of delete if there are expenses
      group.isArchived = true
      group.archivedAt = new Date()
      group.archivedBy = req.user._id
      await group.save()

      res.status(200).json({
        success: true,
        message: 'Group archived successfully (expenses preserved)'
      })
    } else {
      // Safe to delete if no expenses
      await Group.findByIdAndDelete(id)

      res.status(200).json({
        success: true,
        message: 'Group deleted successfully'
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete group',
      error: error.message
    })
  }
})

module.exports = {
  createGroup,
  getUserGroups,
  getGroup,
  addGroupExpense,
  getGroupExpenses,
  getGroupBalances,
  createSettlement,
  completeSettlement,
  deleteGroup
}
