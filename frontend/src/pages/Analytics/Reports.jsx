import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { analyticsService } from '../../services/analytics'
import { useNotification } from '../../context/NotificationContext'
import { 
  DownloadIcon, 
  CalendarIcon, 
  FileTextIcon,
  TrendingUpIcon,
  PieChartIcon
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'

const Reports = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)
  const { showSuccess, showError } = useNotification()

  const reportTypes = [
    {
      id: 'monthly',
      name: 'Monthly Report',
      description: 'Category breakdown, trends, and insights for the month',
      icon: <TrendingUpIcon size={20} />,
      color: 'primary'
    },
    {
      id: 'category',
      name: 'Category Report',
      description: 'Deep dive into specific category spending',
      icon: <PieChartIcon size={20} />,
      color: 'secondary'
    },
    {
      id: 'custom',
      name: 'Custom Date Range',
      description: 'Expenses between any two dates',
      icon: <CalendarIcon size={20} />,
      color: 'accent'
    }
  ]

  const generateReport = async (type) => {
    try {
      setLoading(true)
      const reportData = await analyticsService.generateReport(type)
      setReports(prev => [reportData, ...prev])
      showSuccess(`${type} report generated successfully!`)
    } catch (error) {
      showError('Failed to generate report')
    } finally {
      setLoading(false)
    }
  }

  const downloadReport = async (report, format) => {
    try {
      const blob = await analyticsService.exportData(format, {
        reportId: report.id,
        type: report.type
      })
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${report.name}-${format}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      showSuccess(`Report downloaded as ${format.toUpperCase()}`)
    } catch (error) {
      showError('Failed to download report')
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Generate detailed reports about your spending patterns
        </p>
      </motion.div>

      {/* Report Types */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportTypes.map((reportType, index) => (
          <motion.div
            key={reportType.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg cursor-pointer" hover>
              <div className="text-center space-y-4">
                <div className={`w-16 h-16 bg-gradient-to-br from-${reportType.color}-400 to-${reportType.color}-600 rounded-2xl flex items-center justify-center text-white mx-auto`}>
                  {reportType.icon}
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {reportType.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {reportType.description}
                  </p>
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  loading={loading}
                  onClick={() => generateReport(reportType.id)}
                  icon={<FileTextIcon size={16} />}
                >
                  Generate Report
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Generated Reports */}
      {reports.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Generated Reports
              </h3>
              <Badge variant="primary">{reports.length} reports</Badge>
            </div>

            <div className="space-y-4">
              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center text-white">
                      <FileTextIcon size={16} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {report.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Generated {new Date(report.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<DownloadIcon size={16} />}
                      onClick={() => downloadReport(report, 'pdf')}
                    >
                      PDF
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<DownloadIcon size={16} />}
                      onClick={() => downloadReport(report, 'csv')}
                    >
                      CSV
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  )
}

export default Reports
