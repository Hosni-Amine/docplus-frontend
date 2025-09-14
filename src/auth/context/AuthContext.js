/**
 * Authentication Context
 * Centralized state management for authentication
 */

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/router'
import AuthService from '../services/auth.service'
import { AUTH_CONFIG } from '../config'

// Default context value
const defaultAuthContext = {
  user: null,
  loading: true,
  isAuthenticated: false,
  isInitialized: false,
  error: null,
  login: () => Promise.resolve({ success: false }),
  register: () => Promise.resolve({ success: false }),
  logout: () => Promise.resolve({ success: false }),
  requestOTP: () => Promise.resolve({ success: false }),
  verifyOTP: () => Promise.resolve({ success: false }),
  forgotPassword: () => Promise.resolve({ success: false }),
  resetPassword: () => Promise.resolve({ success: false }),
  refreshUser: () => Promise.resolve({ success: false }),
  clearError: () => {}
}

// Create context
const AuthContext = createContext(defaultAuthContext)

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const router = useRouter()

  // Check if user is authenticated
  const isAuthenticated = !!user

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      setError(null)
      const response = await AuthService.getCurrentUser()

      if (response.success) {
        const userData = response.data.user || response.data
        setUser(userData)
        localStorage.setItem(AUTH_CONFIG.storage.user, JSON.stringify(userData))

        return response
      } else {
        setError(response.error)

        return response
      }
    } catch (err) {
      const errorMessage = 'Failed to refresh user data'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    }
  }, [])

  // Initialize authentication on mount (SSR-safe)
  useEffect(() => {
    const initAuth = async () => {
      try {
        setError(null)

        // Check if we're on the client side
        if (typeof window === 'undefined') {
          setLoading(false)
          setIsInitialized(true)

          return
        }

        const token = localStorage.getItem(AUTH_CONFIG.storage.token)
        console.log('🔍 Auth Init Debug:', { token: token ? 'exists' : 'missing', tokenLength: token?.length })

        if (!token) {
          setLoading(false)
          setIsInitialized(true)

          return
        }

        // Verify token and get user data
        const response = await AuthService.getCurrentUser()
        console.log('🔍 Auth Init Response:', response)

        if (response.success) {
          setUser(response.data.user || response.data)
          console.log('✅ User set:', response.data.user || response.data)
        } else {
          // Token is invalid, clear storage
          await AuthService.logout()
          setUser(null)
        }
      } catch (err) {
        console.error('Auth initialization error:', err)
        setError('Authentication initialization failed')
        setUser(null)
        if (typeof window !== 'undefined') {
          await AuthService.logout()
        }
      } finally {
        setLoading(false)
        setIsInitialized(true)
      }
    }

    initAuth()
  }, [])

  // Listen for custom token update events
  useEffect(() => {
    const handleTokenUpdate = () => {
      console.log('🔄 Token update event received, refreshing auth...')
      refreshUser()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    return () => window.removeEventListener('tokenUpdated', handleTokenUpdate)
  }, [refreshUser])

  // Login function
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true)
      setError(null)

      const response = await AuthService.login(email, password)

      if (response.success) {
        const { data } = response

        // Store token and user data
        if (data.token) {
          localStorage.setItem(AUTH_CONFIG.storage.token, data.token)
        }
        if (data.user) {
          localStorage.setItem(AUTH_CONFIG.storage.user, JSON.stringify(data.user))
          setUser(data.user)
        }

        return response
      } else {
        setError(response.error)

        return response
      }
    } catch (err) {
      const errorMessage = 'Login failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  // Register function
  const register = useCallback(async userData => {
    try {
      setLoading(true)
      setError(null)

      const response = await AuthService.register(userData)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (err) {
      const errorMessage = 'Registration failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  // Logout function
  const logout = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await AuthService.logout()

      setUser(null)
      router.push(AUTH_CONFIG.routes.login)

      return response
    } catch (err) {
      console.error('Logout error:', err)

      // Force logout even if API call fails
      setUser(null)
      router.push(AUTH_CONFIG.routes.login)

      return { success: true, message: 'Logged out successfully' }
    } finally {
      setLoading(false)
    }
  }, [router])

  // Request OTP function
  const requestOTP = useCallback(async email => {
    try {
      setError(null)
      const response = await AuthService.requestOTP(email)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (err) {
      const errorMessage = 'OTP request failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    }
  }, [])

  // Verify OTP function
  const verifyOTP = useCallback(async (email, otpCode, otpConfirmationToken) => {
    try {
      setError(null)
      const response = await AuthService.verifyOTP(email, otpCode, otpConfirmationToken)

      if (response.success) {
        // Store token and user data if provided
        if (response.data.token) {
          localStorage.setItem(AUTH_CONFIG.storage.token, response.data.token)
          console.log('✅ Token stored, dispatching update event')

          // Dispatch custom event to notify auth context of token update
          window.dispatchEvent(new CustomEvent('tokenUpdated'))
        }
        if (response.data.user) {
          localStorage.setItem(AUTH_CONFIG.storage.user, JSON.stringify(response.data.user))
          setUser(response.data.user)
        }
      } else {
        setError(response.error)
      }

      return response
    } catch (err) {
      const errorMessage = 'OTP verification failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    }
  }, [])

  // Forgot password function
  const forgotPassword = useCallback(async email => {
    try {
      setError(null)
      const response = await AuthService.forgotPassword(email)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (err) {
      const errorMessage = 'Password reset request failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    }
  }, [])

  // Reset password function
  const resetPassword = useCallback(async (token, password) => {
    try {
      setError(null)
      const response = await AuthService.resetPassword(token, password)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (err) {
      const errorMessage = 'Password reset failed due to network error'
      setError(errorMessage)

      return { success: false, error: errorMessage }
    }
  }, [])

  // Context value
  const value = {
    user,
    loading,
    isAuthenticated,
    isInitialized,
    error,
    login,
    register,
    logout,
    requestOTP,
    verifyOTP,
    forgotPassword,
    resetPassword,
    refreshUser,
    clearError
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}

export default AuthContext
