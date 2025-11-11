import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { 
  MenuIcon, 
  XIcon, 
  SunIcon, 
  MoonIcon, 
  UserIcon,
  LogOutIcon,
  SettingsIcon,
  BellIcon,
  Calculator,
  TrendingUpIcon,
  AlertCircleIcon,
  CreditCardIcon,
  ArrowRightIcon,
  ClockIcon,
  DollarSignIcon,
  BotIcon,
  SparklesIcon
} from 'lucide-react'
import clsx from 'clsx'
import Chatbot from '../../components/chatbot/Chatbot'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showChatbot, setShowChatbot] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()

   const navigation = [
    { name: 'Dashboard', href: '/', current: location.pathname === '/' },
    { name: 'Expenses', href: '/expenses', current: location.pathname === '/expenses' },
    { name: 'Groups', href: '/groups', current: location.pathname === '/groups' },
    { name: 'Budget', href: '/budget', current: location.pathname === '/budget' },
    { name: 'Analytics', href: '/analytics', current: location.pathname === '/analytics' }
  ]

  // ✅ FIXED: AI Chat Popover Component with proper close handling
  const AIChatPopover = () => (
    <Popover className="relative">
      {({ open, close }) => (
        <>
          <PopoverButton className="p-2 rounded-lg bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 text-indigo-600 hover:from-indigo-100 hover:to-purple-100 dark:hover:from-indigo-800/30 dark:hover:to-purple-800/30 transition-all duration-200 relative group">
            <div className="relative">
              <BotIcon size={18} className={clsx(
                'transition-transform duration-200',
                open && 'scale-110'
              )} />
              <SparklesIcon size={10} className="absolute -top-1 -right-1 text-yellow-500 animate-pulse" />
            </div>
            
            {/* AI Badge */}
            <span className="absolute -top-1 -right-1 bg-yellow-400 text-indigo-900 text-xs font-bold px-1 py-0.5 rounded-full shadow-sm">
              AI
            </span>
            
            {/* Hover indicator */}
            <div className="absolute inset-0 rounded-lg bg-indigo-500/10 scale-0 group-hover:scale-100 transition-transform duration-200"></div>
          </PopoverButton>

          <AnimatePresence>
            {open && (
              <PopoverPanel
                static
                as={motion.div}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg relative">
                        <BotIcon size={20} className="text-white" />
                        <SparklesIcon size={12} className="absolute -top-1 -right-1 text-yellow-300" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI Assistant</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Your smart expense helper</p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-yellow-400 text-indigo-900 text-xs font-bold rounded-full">
                      Smart
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="space-y-4">
                    {/* Feature Description */}
                    <div className="flex items-start space-x-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                      <BotIcon size={20} className="text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-indigo-800 dark:text-indigo-200">
                          Smart Conversation
                        </p>
                        <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
                          Chat naturally to add expenses, check spending, and get insights!
                        </p>
                      </div>
                    </div>

                    {/* What You Can Do */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                        <SparklesIcon size={16} className="mr-2 text-indigo-500" />
                        What You Can Ask
                      </h4>
                      
                      <div className="space-y-2">
                        {/* Add Expense */}
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                            <DollarSignIcon size={14} className="text-green-600 dark:text-green-400" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">"I spent ₹250 on lunch"</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Add expenses naturally</p>
                          </div>
                        </div>

                        {/* Check Spending */}
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                            <TrendingUpIcon size={14} className="text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">"Show my recent transactions"</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Get spending insights</p>
                          </div>
                        </div>

                        {/* Analytics */}
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                            <AlertCircleIcon size={14} className="text-purple-600 dark:text-purple-400" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">"Show me my spending trends"</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Smart analytics</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ✅ FIXED: CTA Button that properly opens chatbot and closes popover */}
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        console.log('🤖 Opening chatbot from header popover...')
                        close() // ✅ Close the popover first
                        setTimeout(() => {
                          setShowChatbot(true) // ✅ Then open chatbot
                        }, 100)
                      }}
                      className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <BotIcon size={20} />
                      <span>Start Chat</span>
                      <SparklesIcon size={16} />
                    </button>

                    {/* Footer */}
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                        <SparklesIcon size={12} />
                        <span>Powered by AI • Always learning</span>
                        <SparklesIcon size={12} />
                      </div>
                    </div>
                  </div>
                </div>
              </PopoverPanel>
            )}
          </AnimatePresence>
        </>
      )}
    </Popover>
  )

  // ✅ NEW: Notification Popover Component (unchanged)
  const NotificationPopover = () => (
    <Popover className="relative">
      {({ open }) => (
        <>
          <PopoverButton className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors relative group">
            <BellIcon size={18} className={clsx(
              'transition-transform duration-200',
              open && 'scale-110'
            )} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            
            {/* Hover indicator */}
            <div className="absolute inset-0 rounded-lg bg-blue-500/10 scale-0 group-hover:scale-100 transition-transform duration-200"></div>
          </PopoverButton>

          <AnimatePresence>
            <PopoverPanel
              as={motion.div}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <BellIcon size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Stay updated on your spending</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 text-xs font-medium rounded-full">
                    Beta
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="space-y-4">
                  {/* Under Development Notice */}
                  <div className="flex items-start space-x-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <AlertCircleIcon size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                        Work in Progress
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                        This feature is currently under development and will be available soon!
                      </p>
                    </div>
                  </div>

                  {/* Feature Preview */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                      <TrendingUpIcon size={16} className="mr-2 text-blue-500" />
                      Upcoming Features
                    </h4>
                    
                    <div className="space-y-2">
                      {/* Budget Alert */}
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                          <AlertCircleIcon size={14} className="text-red-600 dark:text-red-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Budget Alerts</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Get notified when you exceed your spending limits</p>
                        </div>
                      </div>

                      {/* Daily Spending Summary */}
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                          <ClockIcon size={14} className="text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Daily Spending Reminders</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Gentle reminders to log your daily expenses</p>
                        </div>
                      </div>

                      {/* Smart Insights */}
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                          <TrendingUpIcon size={14} className="text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Smart Insights</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">AI-powered spending pattern analysis</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                      Stay tuned for these amazing features! 🚀
                    </p>
                  </div>
                </div>
              </div>
            </PopoverPanel>
          </AnimatePresence>
        </>
      )}
    </Popover>
  )

  // ✅ NEW: UPI Merge Popover Component (unchanged)
  const UPIMergePopover = () => (
    <Popover className="relative">
      {({ open }) => (
        <>
          <PopoverButton className="hidden sm:flex p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors relative group">
            <Calculator size={18} className={clsx(
              'transition-transform duration-200',
              open && 'scale-110 rotate-12'
            )} />
            
            {/* Hover indicator */}
            <div className="absolute inset-0 rounded-lg bg-purple-500/10 scale-0 group-hover:scale-100 transition-transform duration-200"></div>
            
            {/* Feature badge */}
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full"></span>
          </PopoverButton>

          <AnimatePresence>
            <PopoverPanel
              as={motion.div}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                      <Calculator size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Expense Merge</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Combine & track daily spending</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 text-xs font-medium rounded-full">
                    Coming Soon
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="space-y-4">
                  {/* Under Development Notice */}
                  <div className="flex items-start space-x-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                    <Calculator size={20} className="text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                        Smart Expense Aggregation
                      </p>
                      <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                        Work in progress - This revolutionary feature will transform how you track expenses!
                      </p>
                    </div>
                  </div>

                  {/* Feature Preview */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                      <CreditCardIcon size={16} className="mr-2 text-purple-500" />
                      What This Feature Will Do
                    </h4>
                    
                    <div className="space-y-3">
                      {/* Daily Aggregation */}
                      <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                          <ClockIcon size={14} className="text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Daily Expense Combining</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Automatically combine all expenses from today and show total spending</p>
                        </div>
                      </div>

                      {/* App-wise Breakdown */}
                      <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                          <CreditCardIcon size={14} className="text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">App-wise Spending Analysis</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">See how much you spent through different UPI apps and payment methods</p>
                        </div>
                      </div>

                      {/* Quick Notes */}
                      <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                          <DollarSignIcon size={14} className="text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Quick Expense Notes</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Add context to your spending so you never forget why you spent money</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mock Preview */}
                  <div className="p-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-500">
                    <div className="text-center">
                      <Calculator size={24} className="mx-auto text-gray-400 dark:text-gray-500 mb-2" />
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Preview Coming Soon</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Today's spending: ₹1,250 across 5 transactions</p>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>This feature will help you never forget an expense again!</span>
                      <ArrowRightIcon size={12} />
                    </div>
                  </div>
                </div>
              </div>
            </PopoverPanel>
          </AnimatePresence>
        </>
      )}
    </Popover>
  )

    return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo - Responsive */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center min-w-0 flex-shrink-0"
          >
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm sm:text-lg">₹</span>
              </div>
              <span className="hidden xs:block text-lg sm:text-xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent truncate">
                SmartExpense
              </span>
              <span className="xs:hidden text-lg font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                SE
              </span>
            </Link>
          </motion.div>

          {/* Desktop Navigation - Hidden on mobile */}
          <nav className="hidden lg:flex space-x-4 xl:space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={clsx(
                  'px-2 xl:px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  item.current
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right Side Actions - Mobile Optimized */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            {/* Theme Toggle - Smaller on mobile */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </motion.button>

            {/* ✅ FIXED: AI Chat Popover with BotIcon */}
            <AIChatPopover />

            {/* ✅ NEW: UPI Merge Popover - Hidden on small screens */}
            <UPIMergePopover />

            {/* ✅ UPDATED: Notification Popover */}
            <NotificationPopover />

            {/* User Menu - Mobile Optimized */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-1 sm:space-x-2 p-1 sm:p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs sm:text-sm font-semibold">
                    {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300 max-w-24 truncate">
                  {user?.fullName || 'User'}
                </span>
              </motion.button>

              <AnimatePresence>
                {showUserMenu && (
                  <>
                    {/* Backdrop for mobile */}
                    <div 
                      className="fixed inset-0 z-10 sm:hidden"
                      onClick={() => setShowUserMenu(false)}
                    />
                    
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-40 sm:w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-20"
                    >
                      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {user?.fullName || 'User'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {user?.email}
                        </p>
                      </div>
                      
                      <Link
                        to="/profile"
                        className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <UserIcon size={16} className="mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <SettingsIcon size={16} className="mr-2" />
                        Settings
                      </Link>
                      <button
                        onClick={() => {
                          logout()
                          setShowUserMenu(false)
                        }}
                        className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOutIcon size={16} className="mr-2" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
            >
              {isMenuOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700"
          >
            <div className="px-4 py-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={clsx(
                    'block px-3 py-3 rounded-lg text-base font-medium transition-colors',
                    item.current
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ FIXED: Conditional Chatbot Rendering */}
      {showChatbot && (
        <Chatbot 
          isOpen={showChatbot} 
          onClose={() => {
            console.log('🤖 Closing chatbot from header...')
            setShowChatbot(false)
          }} 
        />
      )}
    </motion.header>
  )
}

export default Header

