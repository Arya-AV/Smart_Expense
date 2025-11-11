import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../context/NotificationContext'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/input'
import Card from '../../components/ui/Card'
import { EXPENSE_CATEGORIES } from '../../utils/constants'

const Register = () => {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    selectedCategories: []
  })
  const [errors, setErrors] = useState({})
  const { register, loading } = useAuth()
  const { showSuccess, showError } = useNotification()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleCategoryToggle = (category) => {
    setFormData(prev => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(category)
        ? prev.selectedCategories.filter(c => c !== category)
        : [...prev.selectedCategories, category]
    }))
  }

  const validateStep1 = () => {
    const newErrors = {}
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required'
    } else if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Enter valid 10-digit Indian mobile number'
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = () => {
    if (formData.selectedCategories.length < 3) {
      showError('Please select at least 3 expense categories')
      return false
    }
    return true
  }

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateStep2()) {
      return
    }
  
    try {
      const result = await register(formData)
      
      // ✅ FIXED: Check email status in response
      if (result.emailStatus && result.emailStatus.sent) {
        showSuccess('Account created successfully! Please check your email for a welcome message.')
      } else {
        showSuccess('Account created successfully! You can now login to your account.')
        // Show info about email if it failed
        if (result.emailStatus && result.emailStatus.error) {
          console.log('Email sending failed:', result.emailStatus.error)
        }
      }
      
      // ✅ FIXED: Redirect to login instead of dashboard
      setTimeout(() => {
        navigate('/login', { 
          state: { 
            message: 'Account created successfully! Please login with your credentials.',
            email: formData.email 
          }
        })
      }, 2000) // Give user time to see the success message
      
    } catch (error) {
      console.error('Registration error:', error)
      showError(error.response?.data?.error?.message || error.message || 'Registration failed')
    }
  }



  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="mx-auto w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mb-4"
          >
            <span className="text-white font-bold text-3xl">₹</span>
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text">Join SmartExpense</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {step === 1 ? 'Create your account' : 'Choose your expense categories'}
          </p>
        </div>

        <Card className="p-8" gradient glassEffect>
          {step === 1 ? (
            /* Step 1: Basic Information */
            <form onSubmit={(e) => { e.preventDefault(); handleNext(); }} className="space-y-6">
              <Input
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                error={errors.fullName}
                required
              />

              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                error={errors.email}
                required
              />

              <Input
                label="Phone Number"
                name="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="9876543210"
                error={errors.phoneNumber}
                required
              />

              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                error={errors.password}
                required
              />

              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                error={errors.confirmPassword}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                icon={<ArrowRightIcon size={20} />}
                iconPosition="right"
              >
                Continue
              </Button>
            </form>
          ) : (
            /* Step 2: Category Selection */
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Select Your Expense Categories
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  Choose at least 3 categories that match your spending habits. You can always change these later.
                </p>

                <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {EXPENSE_CATEGORIES.map(category => (
                    <motion.button
                      key={category}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleCategoryToggle(category)}
                      className={`p-3 text-sm rounded-lg border-2 transition-all duration-200 text-left ${
                        formData.selectedCategories.includes(category)
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{category}</span>
                        {formData.selectedCategories.includes(category) && (
                          <CheckIcon size={16} className="text-primary-600" />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                  Selected: {formData.selectedCategories.length} categories
                </p>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setStep(1)}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  icon={<CheckIcon size={20} />}
                  iconPosition="right"
                >
                  Create Account
                </Button>
              </div>
            </form>
          )}

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Register
