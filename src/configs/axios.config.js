import axios from 'axios'
import { AUTH_CONFIG } from 'src/auth/config'

// ** Create axios instance with config
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

// Add request interceptor to dynamically add token
axiosInstance.interceptors.request.use(
  config => {
    const token = localStorage.getItem(AUTH_CONFIG.storage.token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle token expiration
axiosInstance.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // Check if the error is due to token expiration (401 Unauthorized or 403 Forbidden)
    if (error.response?.status === 401) {
      
      // Clear the expired token and user data
      localStorage.removeItem(AUTH_CONFIG.storage.token)
      
      // Dispatch custom event to notify AuthContext
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('tokenExpired'))
      }
    }
    
    return Promise.reject(error)
  }
)

export default axiosInstance
