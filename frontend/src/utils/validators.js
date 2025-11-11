// Email validation - standard email format
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim())
}

// Phone number validation - Indian 10-digit mobile numbers
export const validatePhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') return false
  // Indian mobile numbers start with 6, 7, 8, or 9 and have 10 digits total
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\D/g, '')) // Remove non-digits first
}

// Password validation - minimum 6 characters
export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') return false
  return password.trim().length >= 6
}

// Strong password validation - uppercase, lowercase, number, special char
export const validateStrongPassword = (password) => {
  if (!password || typeof password !== 'string') return false
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  return strongPasswordRegex.test(password)
}

// Amount validation - positive numbers
export const validateAmount = (amount) => {
  if (amount === null || amount === undefined || amount === '') return false
  const numAmount = parseFloat(amount)
  return !isNaN(numAmount) && numAmount > 0 && numAmount <= 10000000 // Max 1 crore
}

// Required field validation
export const validateRequired = (value) => {
  if (value === null || value === undefined) return false
  return String(value).trim().length > 0
}

// URL validation
export const validateUrl = (url) => {
  if (!url || typeof url !== 'string') return false
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch (error) {
    return false
  }
}

// Date validation
export const validateDate = (date) => {
  if (!date) return false
  const dateObj = new Date(date)
  return dateObj instanceof Date && !isNaN(dateObj.getTime())
}

// Indian name validation (supports Hindi names)
export const validateName = (name) => {
  if (!name || typeof name !== 'string') return false
  const trimmedName = name.trim()
  // Allow alphabets, spaces, dots, hyphens (includes Unicode for Hindi names)
  const nameRegex = /^[a-zA-Z\u0900-\u097F\s.-]+$/
  return trimmedName.length >= 2 && trimmedName.length <= 50 && nameRegex.test(trimmedName)
}

// Category validation
export const validateCategory = (category, allowedCategories = []) => {
  if (!category || typeof category !== 'string') return false
  if (allowedCategories.length === 0) return true // No restrictions
  return allowedCategories.includes(category)
}

// Payment method validation
export const validatePaymentMethod = (method) => {
  const allowedMethods = ['Cash', 'Card', 'UPI', 'Net Banking', 'Digital Wallet']
  return allowedMethods.includes(method)
}

// Percentage validation (0-100)
export const validatePercentage = (percentage) => {
  const num = parseFloat(percentage)
  return !isNaN(num) && num >= 0 && num <= 100
}

// Indian PIN code validation
export const validatePinCode = (pinCode) => {
  if (!pinCode || typeof pinCode !== 'string') return false
  const pinRegex = /^[1-9][0-9]{5}$/
  return pinRegex.test(pinCode.replace(/\s/g, ''))
}

// Age validation
export const validateAge = (age) => {
  const numAge = parseInt(age)
  return !isNaN(numAge) && numAge >= 13 && numAge <= 120
}

// File type validation
export const validateFileType = (fileName, allowedTypes = []) => {
  if (!fileName || typeof fileName !== 'string') return false
  if (allowedTypes.length === 0) return true
  
  const fileExtension = fileName.toLowerCase().split('.').pop()
  return allowedTypes.includes(fileExtension)
}

// File size validation (in MB)
export const validateFileSize = (fileSize, maxSizeMB = 5) => {
  const fileSizeMB = fileSize / (1024 * 1024)
  return fileSizeMB <= maxSizeMB
}

// Text length validation
export const validateTextLength = (text, minLength = 0, maxLength = 1000) => {
  if (text === null || text === undefined) return minLength === 0
  const textLength = String(text).trim().length
  return textLength >= minLength && textLength <= maxLength
}

// Indian GST number validation
export const validateGSTNumber = (gstNumber) => {
  if (!gstNumber || typeof gstNumber !== 'string') return false
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  return gstRegex.test(gstNumber.replace(/\s/g, ''))
}

// Expense description validation
export const validateExpenseDescription = (description) => {
  if (!description || typeof description !== 'string') return false
  const trimmedDesc = description.trim()
  return trimmedDesc.length >= 3 && trimmedDesc.length <= 200
}

// Budget period validation
export const validateBudgetPeriod = (period) => {
  const allowedPeriods = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly']
  return allowedPeriods.includes(period)
}

// Validation result helper
export const createValidationResult = (isValid, message = '') => {
  return {
    isValid,
    message: isValid ? '' : message
  }
}

// Validate multiple fields
export const validateFields = (fields) => {
  const results = {}
  let allValid = true
  
  for (const [fieldName, { value, validators }] of Object.entries(fields)) {
    results[fieldName] = { isValid: true, message: '' }
    
    for (const validator of validators) {
      const result = validator(value)
      if (!result.isValid) {
        results[fieldName] = result
        allValid = false
        break
      }
    }
  }
  
  return { isValid: allValid, results }
}

// Common validation chains
export const getEmailValidators = () => [
  (value) => createValidationResult(validateRequired(value), 'Email is required'),
  (value) => createValidationResult(validateEmail(value), 'Please enter a valid email address')
]

export const getPhoneValidators = () => [
  (value) => createValidationResult(validateRequired(value), 'Phone number is required'),
  (value) => createValidationResult(validatePhoneNumber(value), 'Please enter a valid 10-digit mobile number')
]

export const getPasswordValidators = () => [
  (value) => createValidationResult(validateRequired(value), 'Password is required'),
  (value) => createValidationResult(validatePassword(value), 'Password must be at least 6 characters long')
]

export const getAmountValidators = () => [
  (value) => createValidationResult(validateRequired(value), 'Amount is required'),
  (value) => createValidationResult(validateAmount(value), 'Please enter a valid amount (greater than 0)')
]

export default {
  validateEmail,
  validatePhoneNumber,
  validatePassword,
  validateStrongPassword,
  validateAmount,
  validateRequired,
  validateUrl,
  validateDate,
  validateName,
  validateCategory,
  validatePaymentMethod,
  validatePercentage,
  validatePinCode,
  validateAge,
  validateFileType,
  validateFileSize,
  validateTextLength,
  validateGSTNumber,
  validateExpenseDescription,
  validateBudgetPeriod,
  createValidationResult,
  validateFields,
  getEmailValidators,
  getPhoneValidators,
  getPasswordValidators,
  getAmountValidators
}
