// api.js - FIXED VERSION
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ✅ FIXED: Use the exact same keys as AuthContext
const STORAGE_KEYS = {
  AUTH_TOKEN: "authToken",
  AUTH_USER: "authUser",
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ✅ FIXED: Request interceptor with proper token retrieval
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)
    
    // ✅ Debug logging
    console.log('🔑 Token from localStorage:', token ? '✅ Found' : '❌ Missing')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('📤 Authorization header set:', `Bearer ${token.substring(0, 20)}...`)
    }
    
    config.metadata = { startTime: new Date() }
    return config
  },
  (error) => {
    console.error('❌ Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// ✅ FIXED: Response interceptor
api.interceptors.response.use(
  (response) => {
    const endTime = new Date()
    const duration = endTime - response.config.metadata.startTime
    console.log(`✅ API Request: ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`)
    return response
  },
  (error) => {
    console.error('❌ API Error:', error.response?.status, error.response?.data)
    
    if (error.response?.status === 401) {
      console.warn('🚨 401 Unauthorized - clearing auth data')
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER)
      // Don't redirect here, let AuthContext handle it
    }
    
    return Promise.reject(error)
  }
)

export default api
