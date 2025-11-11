import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { budgetService } from '../../services/budget'
import { useNotification } from '../../context/NotificationContext'
import { 
  AlertTriangleIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  BellIcon,
  SettingsIcon
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { CURRENCY_SYMBOL } from '../../utils/constants'

const BudgetAlerts = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const { showSuccess, showError } = useNotification()

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      const data = await budgetService.getBudgetAlerts()
      setAlerts(data || [])
    } catch (error) {
      console.error('Failed to fetch alerts:', error)
      showError('Failed to load budget alerts')
    } finally {
      setLoading(false)
    }
  }

  const dismissAlert = async (alertId) => {
    try {
      await budgetService.dismissAlert(alertId)
      setAlerts(prev => prev.filter(alert => alert.id !== alertId))
      showSuccess('Alert dismissed')
    } catch (error) {
      showError('Failed to dismiss alert')
    }
  }

  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return <XCircleIcon size={20} className="text-red-500" />
      case 'warning':
        return <AlertTriangleIcon size={20} className="text-yellow-500" />
      case 'info':
        return <CheckCircleIcon size={20} className="text-blue-500" />
      default:
        return <BellIcon size={20} className="text-gray-500" />
    }
  }

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800'
      case 'info':
        return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800'
      default:
        return 'border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700'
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
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Budget Alerts</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Manage your budget notifications and alerts
            </p>
          </div>
          
          <Button variant="outline" icon={<SettingsIcon size={20} />}>
            Settings
          </Button>
        </div>
      </motion.div>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Alerts', count: alerts.filter(a => !a.acknowledged).length, color: 'red' },
          { label: 'Critical', count: alerts.filter(a => a.type === 'critical').length, color: 'red' },
          { label: 'Warnings', count: alerts.filter(a => a.type === 'warning').length, color: 'yellow' },
          { label: 'Resolved', count: alerts.filter(a => a.acknowledged).length, color: 'green' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={`p-6 bg-gradient-to-br from-${stat.color}-50 to-${stat.color}-100 dark:from-${stat.color}-900/20 dark:to-${stat.color}-800/20 border-${stat.color}-200 dark:border-${stat.color}-700`}>
              <div className="text-center">
                <p className={`text-sm font-medium text-${stat.color}-700 dark:text-${stat.color}-300`}>
                  {stat.label}
                </p>
                <p className={`text-3xl font-bold text-${stat.color}-900 dark:text-${stat.color}-100`}>
                  {stat.count}
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Active Alerts */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-6">Active Alerts</h3>
          
          {/* ✅ FIXED: Handle empty alerts properly */}
          {alerts.filter(alert => !alert.acknowledged).length > 0 ? (
            <div className="space-y-4">
              {alerts
                .filter(alert => !alert.acknowledged)
                .map((alert, index) => (
                  <motion.div
                    key={alert.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className={`p-4 border-l-4 rounded-lg ${getAlertColor(alert.type)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        {getAlertIcon(alert.type)}
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {alert.category ? `${alert.category} Budget Alert` : 'Budget Alert'}
                          </h4>
                          <p className="text-gray-700 dark:text-gray-300 mb-2">
                            {alert.message || 'Budget threshold reached'}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                            {alert.category && (
                              <>
                                <span>Category: {alert.category}</span>
                                <span>•</span>
                              </>
                            )}
                            {alert.amount && (
                              <>
                                <span>Amount: {CURRENCY_SYMBOL}{alert.amount.toLocaleString('en-IN')}</span>
                                <span>•</span>
                              </>
                            )}
                            <span>{new Date(alert.triggeredAt || Date.now()).toLocaleDateString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => dismissAlert(alert.id)}
                      >
                        Dismiss
                      </Button>
                    </div>
                  </motion.div>
                ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckCircleIcon size={48} className="mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                All caught up!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                You have no active budget alerts at the moment. Great job staying within your budget!
              </p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}

export default BudgetAlerts
