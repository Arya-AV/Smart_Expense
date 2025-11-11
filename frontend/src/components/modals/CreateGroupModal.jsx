import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { groupService } from '../../services/groups'
import { useNotification } from '../../context/NotificationContext'
import { PlusIcon, XIcon, UsersIcon } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { GROUP_TYPES } from '../../utils/constants'

const CreateGroupModal = ({ isOpen, onClose, onGroupCreated }) => {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    groupType: 'Friends',
    members: ['']
  })
  const [errors, setErrors] = useState({})
  const { showSuccess, showError } = useNotification()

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

  const handleMemberChange = (index, value) => {
    const newMembers = [...formData.members]
    newMembers[index] = value
    setFormData(prev => ({
      ...prev,
      members: newMembers
    }))
  }

  const addMember = () => {
    setFormData(prev => ({
      ...prev,
      members: [...prev.members, '']
    }))
  }

  const removeMember = (index) => {
    if (formData.members.length > 1) {
      const newMembers = formData.members.filter((_, i) => i !== index)
      setFormData(prev => ({
        ...prev,
        members: newMembers
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Group name is required'
    }

    const validMembers = formData.members.filter(member => member.trim() !== '')
    if (validMembers.length === 0) {
      newErrors.members = 'At least one member email is required'
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const invalidEmails = validMembers.filter(email => !emailRegex.test(email))
    if (invalidEmails.length > 0) {
      newErrors.members = 'Please enter valid email addresses'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)
      
      const groupData = {
        ...formData,
        members: formData.members.filter(member => member.trim() !== '')
      }

      const newGroup = await groupService.createGroup(groupData)
      
      showSuccess('Group created successfully!')
      onGroupCreated?.(newGroup)
      onClose()
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        groupType: 'Friends',
        members: ['']
      })
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to create group')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Group"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Group Name"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          placeholder="e.g., College Trip, Family Expenses"
          error={errors.name}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-800 transition-all duration-200"
            placeholder="What is this group for?"
          />
        </div>

        <Select
          label="Group Type"
          value={formData.groupType}
          onChange={(value) => setFormData(prev => ({ ...prev, groupType: value }))}
          options={GROUP_TYPES.map(type => ({ value: type, label: type }))}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Add Members
          </label>
          <div className="space-y-3">
            {formData.members.map((member, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="flex-1">
                  <Input
                    type="email"
                    value={member}
                    onChange={(e) => handleMemberChange(index, e.target.value)}
                    placeholder="Enter email address"
                    icon={<UsersIcon size={20} />}
                  />
                </div>
                {formData.members.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeMember(index)}
                    icon={<XIcon size={16} />}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  />
                )}
              </div>
            ))}
          </div>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addMember}
            icon={<PlusIcon size={16} />}
            className="mt-3"
          >
            Add Another Member
          </Button>
          
          {errors.members && (
            <p className="mt-2 text-sm text-red-500">{errors.members}</p>
          )}
        </div>

        <div className="flex space-x-4 pt-6">
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={loading}
            icon={<PlusIcon size={20} />}
          >
            Create Group
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default CreateGroupModal
