import React, { createContext, useContext, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

// Create Context
const NotificationContext = createContext()

// Notification Provider Component
export const NotificationProvider = ({ children }) => {
  // Success notification
  const showSuccess = (message, options = {}) => {
    toast.success(message, {
      duration: 4000,
      position: 'top-right',
      style: {
        background: '#10b981',
        color: '#fff',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        fontWeight: '500'
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#10b981'
      },
      ...options
    })
  }

  // Error notification
  const showError = (message, options = {}) => {
    toast.error(message, {
      duration: 5000,
      position: 'top-right',
      style: {
        background: '#ef4444',
        color: '#fff',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        fontWeight: '500'
      },
      iconTheme: {
        primary: '#fff',
        secondary: '#ef4444'
      },
      ...options
    })
  }

  // Info notification
  const showInfo = (message, options = {}) => {
    toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: 'ℹ️',
      style: {
        background: '#3b82f6',
        color: '#fff',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        fontWeight: '500'
      },
      ...options
    })
  }

  // Warning notification
  const showWarning = (message, options = {}) => {
    toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: '⚠️',
      style: {
        background: '#f59e0b',
        color: '#fff',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        fontWeight: '500'
      },
      ...options
    })
  }

  // Loading notification
  const showLoading = (message) => {
    return toast.loading(message, {
      position: 'top-right',
      style: {
        background: '#6b7280',
        color: '#fff',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        fontWeight: '500'
      }
    })
  }

  // Dismiss notification
  const dismiss = (toastId) => {
    toast.dismiss(toastId)
  }

  // Dismiss all notifications
  const dismissAll = () => {
    toast.dismiss()
  }

  // Context Value
  const value = {
    showSuccess,
    showError,
    showInfo,
    showWarning,
    showLoading,
    dismiss,
    dismissAll
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          className: '',
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            theme: {
              primary: 'green',
              secondary: 'black',
            },
          },
        }}
      />
    </NotificationContext.Provider>
  )
}

// Custom Hook
export const useNotification = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider')
  }
  return context
}
