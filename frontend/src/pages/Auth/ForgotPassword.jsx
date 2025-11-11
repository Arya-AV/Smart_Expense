import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { authService } from '../../services/auth'
import { useNotification } from '../../context/NotificationContext'
import { ArrowLeftIcon, MailIcon } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Card from '../../components/ui/Card'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const { showSuccess, showError } = useNotification()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Email is required')
      return
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    try {
      setLoading(true)
      await authService.forgotPassword(email)
      setSent(true)
      showSuccess('Password reset instructions sent to your email')
    } catch (error) {
      showError(error.response?.data?.error?.message || 'Failed to send reset email')
      setError(error.response?.data?.error?.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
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
            <MailIcon size={32} className="text-white" />
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text">
            {sent ? 'Check your email' : 'Forgot password?'}
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {sent 
              ? 'We sent password reset instructions to your email'
              : 'Enter your email and we\'ll send you reset instructions'
            }
          </p>
        </div>

        <Card className="p-8" gradient glassEffect>
          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                icon={<MailIcon size={20} />}
                error={error}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
                icon={<MailIcon size={20} />}
              >
                Send Reset Instructions
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MailIcon size={32} className="text-green-600 dark:text-green-400" />
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                If an account with that email exists, you'll receive password reset instructions shortly.
              </p>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  setSent(false)
                  setEmail('')
                }}
              >
                Try Different Email
              </Button>
            </div>
          )}

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors"
            >
              <ArrowLeftIcon size={16} className="mr-1" />
              Back to sign in
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default ForgotPassword
