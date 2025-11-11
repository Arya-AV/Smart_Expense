import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  MicIcon, 
  CpuIcon, 
  UsersIcon, 
  PieChartIcon,
  ArrowRightIcon,
  CheckIcon,
  IndianRupeeIcon
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Homepage = () => {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  }

  const textVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.8, delay: 0.5, ease: "easeOut" }
    }
  }

  const features = [
    {
      icon: <MicIcon size={28} />,
      title: "Voice Input",
      description: "Simply speak your expenses"
    },
    {
      icon: <CpuIcon size={28} />,
      title: "AI Categorization", 
      description: "Smart AI categorizes automatically"
    },
    {
      icon: <UsersIcon size={28} />,
      title: "Group Splitting",
      description: "Split bills with friends easily"
    },
    {
      icon: <PieChartIcon size={28} />,
      title: "Analytics Dashboard",
      description: "Beautiful charts and insights"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white overflow-x-hidden">
      
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full px-4 sm:px-6 py-4 sm:py-6"
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-xl flex items-center justify-center">
              <IndianRupeeIcon size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-emerald-400">SmartExpense</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <Link to="/login">
              <Button 
                variant="outline" 
                size="sm"
                className="border-emerald-400 text-emerald-400 hover:bg-emerald-400 hover:text-slate-900 transition-all duration-300"
              >
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button 
                variant="primary" 
                size="sm"
                className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white shadow-lg"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 py-8 sm:py-16">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-32 w-96 h-96 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          
          {/* Main Headline - Horizontal Layout */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-6"
          >
            <motion.h1 
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-4"
            >
              <span className="bg-gradient-to-r from-emerald-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                India's First
              </span>
            </motion.h1>
            
            <motion.h1 
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-4"
            >
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                AI-Powered Voice
              </span>
            </motion.h1>
            
            <motion.h1 
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold"
            >
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Expense Tracker
              </span>
            </motion.h1>
          </motion.div>

          {/* Presenter Badge */}
          <motion.div
            variants={textVariants}
            initial="hidden"
            animate="visible"
            className="mb-8"
          >
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 backdrop-blur-sm border border-emerald-400/30 rounded-full">
              <span className="text-sm font-medium text-emerald-300">
                🚀 Presented by StarDelta backed by NITJSR
              </span>
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="text-lg sm:text-xl text-slate-300 mb-10 max-w-4xl mx-auto leading-relaxed px-4"
          >
            Track expenses with voice, split bills with friends, and get AI insights. 
            Built specifically for Indian users with UPI, rupee support, and Hindi voice recognition.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12 px-4"
          >
            <Link to="/register" className="w-full sm:w-auto">
              <Button 
                variant="primary" 
                size="lg"
                className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 py-4 px-8 rounded-xl font-semibold text-lg"
                icon={<ArrowRightIcon size={20} />}
                iconPosition="right"
              >
                Start Free - No Credit Card Required
              </Button>
            </Link>
            
            <Link to="/demo" className="w-full sm:w-auto">
              <Button 
                variant="outline" 
                size="lg"
                className="w-full border-2 border-emerald-400/50 text-emerald-300 hover:bg-emerald-400/10 transition-all duration-300 py-4 px-8 rounded-xl font-semibold text-lg backdrop-blur-sm"
              >
                Watch Demo
              </Button>
            </Link>
          </motion.div>

          {/* Voice Demo Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6, duration: 0.8 }}
            className="max-w-2xl mx-auto"
          >
            <Card className="p-6 sm:p-8 bg-gradient-to-br from-slate-800/50 to-slate-700/50 backdrop-blur-sm border border-emerald-400/20 shadow-2xl">
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <MicIcon size={28} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <div className="text-lg sm:text-xl font-semibold text-white mb-2">
                    "I spent 250 rupees on lunch at McDonald's"
                  </div>
                  <div className="text-sm text-slate-300">
                    AI automatically fills: ₹250, Food & Dining, McDonald's lunch
                  </div>
                </div>
              </div>
              
              {/* Voice Wave Animation */}
              <div className="flex justify-center mt-6 space-x-1">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-gradient-to-t from-emerald-500 to-blue-500 rounded-full"
                    animate={{
                      height: [8, 24, 8, 16, 8],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Why Choose SmartExpense?
            </h2>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Built with cutting-edge AI and designed specifically for Indian users
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <Card className="p-6 text-center h-full bg-gradient-to-br from-slate-800/50 to-slate-700/50 backdrop-blur-sm border border-emerald-400/20 hover:border-emerald-400/40 transition-all duration-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-400">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-300">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gradient-to-br from-slate-800/30 to-slate-700/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-8">
                Perfect for Indian Users
              </h2>
              
              <div className="space-y-4">
                {[
                  "Free to use with 100 expenses per month",
                  "Works on all devices - no app download needed", 
                  "Indian context - UPI, rupee formatting",
                  "Voice recognition in Indian English",
                  "Secure with bank-level encryption"
                ].map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="flex items-start space-x-3"
                  >
                    <CheckIcon size={20} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300">{benefit}</span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8">
                <Link to="/register">
                  <Button 
                    variant="primary" 
                    size="lg"
                    className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white shadow-xl transform hover:scale-105 transition-all duration-300"
                    icon={<ArrowRightIcon size={20} />}
                    iconPosition="right"
                  >
                    Start Your Free Account
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-emerald-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl">
                <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                <p className="mb-8 text-emerald-50">
                  Join thousands of Indians who are already tracking their expenses smarter with AI and voice.
                </p>
                
                <div className="grid grid-cols-2 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold">10k+</div>
                    <div className="text-sm text-emerald-100">Active Users</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">50L+</div>
                    <div className="text-sm text-emerald-100">Expenses Tracked</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent mb-6">
            Stop Manual Expense Tracking Today
          </h2>
          <p className="text-lg text-slate-300 mb-10 max-w-2xl mx-auto">
            Save 2+ hours every month with AI-powered voice expense tracking. 
            Your financial data stays secure and private.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button 
                variant="primary" 
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white shadow-xl transform hover:scale-105 transition-all duration-300"
                icon={<ArrowRightIcon size={20} />}
                iconPosition="right"
              >
                Create Free Account
              </Button>
            </Link>
            
            <Link to="/login">
              <Button 
                variant="outline" 
                size="lg"
                className="w-full sm:w-auto border-2 border-emerald-400/50 text-emerald-300 hover:bg-emerald-400/10 transition-all duration-300"
              >
                Already have an account? Login
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-emerald-400/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-lg flex items-center justify-center">
              <IndianRupeeIcon size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-emerald-400">SmartExpense</span>
          </div>
          <p className="text-slate-400">
            Made in India 🇮🇳 for Indians | Built for Hackathon Excellence
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Homepage
