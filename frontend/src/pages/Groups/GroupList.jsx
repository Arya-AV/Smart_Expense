import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { groupService } from '../../services/groups'
import { useNotification } from '../../context/NotificationContext'
import { 
  PlusIcon, 
  UsersIcon, 
  TrendingUpIcon,
  IndianRupeeIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'

const GroupList = () => {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const { showError } = useNotification()

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      setLoading(true)
      const data = await groupService.getUserGroups()
      console.log('📥 Groups data:', data)
      setGroups(Array.isArray(data) ? data : data.groups || data.data || [])
    } catch (error) {
      console.error('Failed to load groups:', error)
      showError('Failed to load groups')
      setGroups([])
    } finally {
      setLoading(false)
    }
  }

  // ✅ FIXED: Helper function to get active member count
  const getActiveMemberCount = (group) => {
    if (!group.members || !Array.isArray(group.members)) return 0
    return group.members.filter(member => member.isActive).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Groups</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Share expenses with friends and family
          </p>
        </div>
        <Button
          as={Link}
          to="/groups/create"
          variant="primary"
          icon={<PlusIcon size={20} />}
        >
          Create Group
        </Button>
      </motion.div>

      {/* Groups Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
      ) : groups.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group, index) => {
            const activeMemberCount = getActiveMemberCount(group)
            
            return (
              <motion.div
                key={group._id || group.id} // ✅ FIXED: Handle both _id and id
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 hover:shadow-lg transition-all duration-200" hover>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
                      {group.name}
                    </h3>
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full">
                      {group.groupType}
                    </span>
                  </div>
                  
                  {group.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {group.description}
                    </p>
                  )}
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <UsersIcon size={16} className="mr-2 flex-shrink-0" />
                      <span>{activeMemberCount} member{activeMemberCount !== 1 ? 's' : ''}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <TrendingUpIcon size={16} className="mr-2 flex-shrink-0" />
                      <span>{group.totalExpenses || 0} expense{(group.totalExpenses || 0) !== 1 ? 's' : ''}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <IndianRupeeIcon size={16} className="mr-2 flex-shrink-0" />
                      <span>₹{(group.totalAmount || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <Button
                    as={Link}
                    to={`/groups/${group._id || group.id}`} // ✅ FIXED: Use _id primarily
                    variant="outline"
                    fullWidth
                    className="group-hover:bg-primary-50 group-hover:border-primary-300 transition-colors"
                  >
                    View Group
                  </Button>
                </Card>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <UsersIcon size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No groups yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Create your first group to start sharing expenses with friends and family.
          </p>
          <Button
            as={Link}
            to="/groups/create"
            variant="primary"
            icon={<PlusIcon size={20} />}
          >
            Create Your First Group
          </Button>
        </motion.div>
      )}
    </div>
  )
}

export default GroupList
