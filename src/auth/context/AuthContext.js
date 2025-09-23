/**
 * Authentication Context
 * Centralized state management for authentication
 */

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import AuthService from '../services/auth.service'
import { AUTH_CONFIG } from '../config'

// Default context value
const defaultAuthContext = {
  user: null,
  loading: true,
  isAuthenticated: false,
  logout: () => Void,
  requestOTP: () => Void,
  verifyOTP: () => Void,
  refreshUser: () => Void
}

// Create context
const AuthContext = createContext(defaultAuthContext)

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      const response = await AuthService.getCurrentUser()

      if (response.user) {
        setUser(response.user)
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error('Refresh user data error:', err)
      throw new Error(err?.message || 'Failed to refresh user data')
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if we're on the client side
        if (typeof window === 'undefined') {
          setLoading(false)
        }

        const token = localStorage.getItem(AUTH_CONFIG.storage.token)
        if (!token) {
          setUser(null)
          setIsAuthenticated(false)
        } else {
          const response = await AuthService.getCurrentUser()
          if (response.user) {
            setUser(response.user)
            setIsAuthenticated(true)
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err)
        setUser(null)
        setIsAuthenticated(false)
        if (typeof window !== 'undefined') {
          localStorage.removeItem(AUTH_CONFIG.storage.token)
        }
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  // Logout function
  const logout = useCallback(async () => {
    try {
      setLoading(true)
      setUser(null)
      setIsAuthenticated(false)
      localStorage.removeItem(AUTH_CONFIG.storage.token)
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Request OTP function
  const requestOTP = useCallback(async email => {
    try {
      const response = await AuthService.requestOTP(email)
      if (!response.otp_confirmation_token) {
        throw new Error(err?.message || 'Failed to send OTP')
      }

      return response
    } catch (err) {
      throw new Error(err?.message || 'Failed to send OTP')
    }
  }, [])

  // Verify OTP function
  const verifyOTP = useCallback(async (email, otpCode, otpConfirmationToken) => {
    try {
      const response = await AuthService.verifyOTP(email, otpCode, otpConfirmationToken)
      if (response.token) {
        localStorage.setItem(AUTH_CONFIG.storage.token, response.token)
        setIsAuthenticated(true)
        try {
          const userResponse = await AuthService.getCurrentUser()
          if (userResponse.user) {
            setUser(userResponse.user)
          }
        } catch (userErr) {
          console.error('Failed to fetch user data after OTP verification:', userErr)
        }

        return { success: true, message: 'OTP verified successfully' }
      } else {
        throw new Error(err?.message || 'Failed to verify OTP')
      }
    } catch (err) {
      throw new Error(err?.message || 'Failed to verify OTP')
    }
  }, [])

  // Context value
  const value = {
    user,
    loading,
    isAuthenticated,
    logout,
    requestOTP,
    verifyOTP,
    refreshUser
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
