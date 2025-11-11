import api from './api'

export const groupService = {
  // Get user groups
  getUserGroups: async () => {
    const response = await api.get('/groups')
    return response.data.data
  },

  // Get single group
  getGroup: async (id) => {
    const response = await api.get(`/groups/${id}`)
    return response.data.data
  },

  // Create new group
  createGroup: async (groupData) => {
    const response = await api.post('/groups', groupData)
    return response.data.data
  },

  // Update group
  updateGroup: async (id, groupData) => {
    const response = await api.put(`/groups/${id}`, groupData)
    return response.data.data
  },

  // ✅ FIXED: Delete group - will need backend endpoint
  deleteGroup: async (id) => {
    const response = await api.delete(`/groups/${id}`)
    return response.data
  },

  // Add group expense
  addGroupExpense: async (groupId, expenseData) => {
    const response = await api.post(`/groups/${groupId}/expenses`, expenseData)
    return response.data
  },

  // Get group expenses
  getGroupExpenses: async (groupId, params = {}) => {
    const response = await api.get(`/groups/${groupId}/expenses`, { params })
    return response.data.data
  },

  // Get group balances
  getGroupBalances: async (groupId) => {
    const response = await api.get(`/groups/${groupId}/balances`)
    return response.data.data
  },

  // ✅ NEW: Get user's total paid amount in group
  getUserGroupPayments: async (groupId) => {
    const response = await api.get(`/groups/${groupId}/user-payments`)
    return response.data.data
  },

  // Create settlement
  createSettlement: async (groupId, settlementData) => {
    const response = await api.post(`/groups/${groupId}/settlements`, settlementData)
    return response.data.data
  },

  // Complete settlement
  completeSettlement: async (settlementId, completionData) => {
    const response = await api.post(`/groups/settlements/${settlementId}/complete`, completionData)
    return response.data.data
  },

  // Invite members
  inviteMembers: async (groupId, emails) => {
    const response = await api.post(`/groups/${groupId}/invite`, { emails })
    return response.data
  },

  // Accept group invitation
  acceptInvitation: async (token) => {
    const response = await api.post('/groups/accept-invitation', { token })
    return response.data.data
  }
}
