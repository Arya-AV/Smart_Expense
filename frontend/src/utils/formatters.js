// Currency formatting utilities for Indian context
export const formatCurrency = (amount, options = {}) => {
  const {
    currency = 'INR',
    locale = 'en-IN',
    showSymbol = true,
    minimumFractionDigits = 0,
    maximumFractionDigits = 2
  } = options

  const formatter = new Intl.NumberFormat(locale, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: currency,
    minimumFractionDigits,
    maximumFractionDigits
  })

  return formatter.format(amount)
}

// Date formatting utilities
export const formatDate = (date, options = {}) => {
  const {
    locale = 'en-IN',
    dateStyle = 'medium'
  } = options

  return new Intl.DateTimeFormat(locale, { dateStyle }).format(new Date(date))
}

export const formatRelativeTime = (date) => {
  const now = new Date()
  const targetDate = new Date(date)
  const diffInMs = now - targetDate
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) return 'Today'
  if (diffInDays === 1) return 'Yesterday'
  if (diffInDays < 7) return `${diffInDays} days ago`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`
  return `${Math.floor(diffInDays / 365)} years ago`
}

// Number formatting utilities
export const formatNumber = (number, options = {}) => {
  const {
    locale = 'en-IN',
    notation = 'standard',
    compactDisplay = 'short'
  } = options

  return new Intl.NumberFormat(locale, {
    notation,
    compactDisplay
  }).format(number)
}

// Percentage formatting
export const formatPercentage = (value, decimals = 1) => {
  return `${(value * 100).toFixed(decimals)}%`
}
