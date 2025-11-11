import React, { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from './hooks/useAuth'
import { useTheme } from './hooks/useTheme'
import { BotIcon, SparklesIcon } from 'lucide-react'

// Layout Components
import Layout from './components/layout/Layout'
import PublicLayout from './components/layout/PublicLayout'

// Import your chatbot component
import Chatbot from './components/chatbot/Chatbot'

// Public Pages
import Homepage from './pages/Homepage'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import ForgotPassword from './pages/Auth/ForgotPassword'

// Protected Pages
import Dashboard from './pages/Dashboard/Dashboard'
import ExpenseList from './pages/Expenses/ExpenseList'
import AddExpense from './pages/Expenses/AddExpense'
import GroupList from './pages/Groups/GroupList'
import AddGroupExpense from './pages/Groups/AddGroupExpense'
import GroupDetail from './pages/Groups/GroupDetails'
import CreateGroup from './pages/Groups/CreateGroup'
import GroupExpenses from './pages/Groups/GroupExpenses'
import BudgetOverview from './pages/Budget/BudgetOverview'
import SetBudget from './pages/Budget/SetBudget'
import BudgetAlerts from './pages/Budget/BudgetAlerts'
import Analytics from './pages/Analytics/SpendingTrends'
import CategoryBreakdown from './pages/Analytics/CategoryBreakdown'
import Reports from './pages/Analytics/Reports'

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}

function App() {
  const { user, loading, isAuthenticated } = useAuth()
  const { theme } = useTheme()
  
  // ✅ ADD CHATBOT STATE HERE
  const [showChatbot, setShowChatbot] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            SmartExpense
          </h3>
          <p className="text-slate-300 mt-2">Loading your dashboard...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'dark' : ''}`}>
      <AnimatePresence mode="wait">
        <Routes>
          {isAuthenticated && user ? (
            // ✅ PROTECTED ROUTES
            <>
              <Route path="/" element={<Layout />}>
                <Route
                  index
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Dashboard />
                    </motion.div>
                  }
                />
                <Route
                  path="dashboard"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Dashboard />
                    </motion.div>
                  }
                />
                <Route
                  path="expenses"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <ExpenseList />
                    </motion.div>
                  }
                />
                <Route
                  path="expenses/add"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <AddExpense />
                    </motion.div>
                  }
                />
                
                {/* ✅ FIXED: Complete Group Routes */}
                <Route
                  path="groups"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <GroupList />
                    </motion.div>
                  }
                />
                <Route
                  path="groups/create"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <CreateGroup />
                    </motion.div>
                  }
                />
                <Route
                  path="groups/:id"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <GroupDetail />
                    </motion.div>
                  }
                />
                <Route
                  path="groups/:id/add-expense"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <AddGroupExpense />
                    </motion.div>
                  }
                />
                <Route
                  path="groups/:id/expenses"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <GroupExpenses />
                    </motion.div>
                  }
                />
                
                {/* Budget Routes */}
                <Route
                  path="budget"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <BudgetOverview />
                    </motion.div>
                  }
                />
                <Route
                  path="budget/set"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <SetBudget />
                    </motion.div>
                  }
                />
                <Route
                  path="budget/edit"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <SetBudget mode="edit" />
                    </motion.div>
                  }
                />
                <Route
                  path="budget/alerts"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <BudgetAlerts />
                    </motion.div>
                  }
                />
                <Route
                  path="analytics"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Analytics />
                    </motion.div>
                  }
                />
                <Route
                  path="analytics/categories"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <CategoryBreakdown />
                    </motion.div>
                  }
                />
                <Route
                  path="analytics/reports"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Reports />
                    </motion.div>
                  }
                />
              </Route>

              {/* Catch all unknown routes */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </>
          ) : (
            // ❌ PUBLIC ROUTES
            <>
              <Route path="/" element={<PublicLayout />}>
                <Route
                  index
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Homepage />
                    </motion.div>
                  }
                />
                <Route
                  path="login"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Login />
                    </motion.div>
                  }
                />
                <Route
                  path="register"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <Register />
                    </motion.div>
                  }
                />
                <Route
                  path="forgot-password"
                  element={
                    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <ForgotPassword />
                    </motion.div>
                  }
                />
              </Route>

              {/* Redirect protected routes to login */}
              <Route path="/dashboard" element={<Navigate to="/login" replace />} />
              <Route path="/expenses/*" element={<Navigate to="/login" replace />} />
              <Route path="/groups/*" element={<Navigate to="/login" replace />} />
              <Route path="/budget/*" element={<Navigate to="/login" replace />} />
              <Route path="/analytics" element={<Navigate to="/login" replace />} />

              {/* Catch all unknown routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </Routes>
      </AnimatePresence>

      {/* ✅ FLOATING AI BUTTON - ADDED DIRECTLY HERE */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          console.log('🤖 Opening AI chatbot from floating button...')
          setShowChatbot(true)
        }}
        className="fixed bottom-4 right-4 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-50 group"
        style={{ 
          boxShadow: '0 4px 20px rgba(99, 102, 241, 0.4)' 
        }}
        aria-label="Open AI Assistant"
      >
        {/* AI Bot Icon */}
        <div className="relative">
          <BotIcon size={20} />
          <SparklesIcon size={10} className="absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
        </div>
        
        {/* AI Badge */}
        <span className="absolute -top-1 -right-1 bg-yellow-400 text-indigo-900 text-xs font-bold px-1.5 py-0.5 rounded-full shadow-sm">
          AI
        </span>
        
        {/* Pulse animation */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-ping opacity-20 group-hover:opacity-30"></div>
        
        {/* Desktop tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none hidden sm:block">
          Ask AI Assistant
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </motion.button>

      {/* ✅ CHATBOT COMPONENT - ADDED DIRECTLY HERE */}
      {showChatbot && (
        <Chatbot 
          isOpen={showChatbot} 
          onClose={() => {
            console.log('🤖 Closing chatbot...')
            setShowChatbot(false)
          }} 
        />
      )}
    </div>
  )
}

export default App
