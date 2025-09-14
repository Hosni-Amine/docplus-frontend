/**
 * Authentication Service
 * Centralized service for all authentication operations
 */

import axiosInstance from 'src/configs/axios.config'
import { AUTH_CONFIG } from '../config'

class AuthService {
  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login response
   */
  async login(email, password) {
    try {
      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.login, {
        login: email,
        password
      })

      return {
        success: true,
        data: response.data,
        message: 'Login successful'
      }
    } catch (error) {
      console.error('Login error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
        details: error.response?.data
      }
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Registration response
   */
  async register(userData) {
    try {
      // Validate required fields
      const requiredFields = ['email', 'phone', 'fullname', 'password', 'address', 'role']
      const missingFields = requiredFields.filter(field => !userData[field])

      if (missingFields.length > 0) {
        return {
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`
        }
      }

      // Sanitize user data
      const sanitizedData = {
        email: userData.email.trim().toLowerCase(),
        phone: userData.phone.trim(),
        fullname: userData.fullname.trim(),
        password: userData.password,
        address: userData.address.trim(),
        role: userData.role.toUpperCase()
      }

      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.register, sanitizedData)

      // Auto-request OTP after successful registration
      try {
        const otpResponse = await this.requestOTP(sanitizedData.email)

        return {
          success: true,
          data: {
            ...response.data,
            otpData: otpResponse.success ? otpResponse.data : null
          },
          message: 'User registered successfully and OTP sent'
        }
      } catch (otpError) {
        console.warn('OTP request failed:', otpError)

        return {
          success: true,
          data: response.data,
          message: 'User registered successfully, but OTP sending failed'
        }
      }
    } catch (error) {
      console.error('Registration error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed',
        details: error.response?.data
      }
    }
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile response
   */
  async getCurrentUser() {
    try {
      const response = await axiosInstance.get(AUTH_CONFIG.endpoints.me)

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('Get current user error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch user data',
        details: error.response?.data
      }
    }
  }

  /**
   * Request OTP for email verification
   * @param {string} email - User email
   * @returns {Promise<Object>} OTP request response
   */
  async requestOTP(email) {
    try {
      console.log('🔍 OTP Request Debug:', {
        email: email,
        endpoint: AUTH_CONFIG.endpoints.requestOTP,
        fullUrl: `${axiosInstance.defaults.baseURL}${AUTH_CONFIG.endpoints.requestOTP}`,
        axiosConfig: {
          baseURL: axiosInstance.defaults.baseURL,
          timeout: axiosInstance.defaults.timeout,
          headers: axiosInstance.defaults.headers
        }
      })

      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.requestOTP, {
        email: email.trim().toLowerCase()
      })

      console.log('✅ OTP Request Success:', response.data)

      return {
        success: true,
        data: response.data,
        message: 'OTP sent successfully'
      }
    } catch (error) {
      console.error('❌ OTP request error:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL,
          timeout: error.config?.timeout
        }
      })

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send OTP',
        details: error.response?.data
      }
    }
  }

  /**
   * Verify OTP code
   * @param {string} email - User email
   * @param {string} otpCode - OTP code
   * @param {string} otpConfirmationToken - OTP confirmation token
   * @returns {Promise<Object>} OTP verification response
   */
  async verifyOTP(email, otpCode, otpConfirmationToken) {
    try {
      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.verifyOTP, {
        email: email.trim().toLowerCase(),
        otp_code: String(otpCode),
        otp_confirmation_token: otpConfirmationToken
      })

      return {
        success: true,
        data: response.data,
        message: 'OTP verified successfully'
      }
    } catch (error) {
      console.error('OTP verification error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to verify OTP',
        details: error.response?.data
      }
    }
  }

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<Object>} Password reset request response
   */
  async forgotPassword(email) {
    try {
      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.forgotPassword, {
        email: email.trim().toLowerCase()
      })

      return {
        success: true,
        data: response.data,
        message: 'Password reset email sent'
      }
    } catch (error) {
      console.error('Forgot password error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send reset email',
        details: error.response?.data
      }
    }
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} password - New password
   * @returns {Promise<Object>} Password reset response
   */
  async resetPassword(token, password) {
    try {
      const response = await axiosInstance.patch(AUTH_CONFIG.endpoints.resetPassword, {
        token,
        password
      })

      return {
        success: true,
        data: response.data,
        message: 'Password reset successfully'
      }
    } catch (error) {
      console.error('Reset password error:', error)

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to reset password',
        details: error.response?.data
      }
    }
  }

  /**
   * Logout user
   * @returns {Promise<Object>} Logout response
   */
  async logout() {
    try {
      // Clear local storage
      localStorage.removeItem(AUTH_CONFIG.storage.token)
      localStorage.removeItem(AUTH_CONFIG.storage.user)
      localStorage.removeItem(AUTH_CONFIG.storage.refreshToken)

      return {
        success: true,
        message: 'Logged out successfully'
      }
    } catch (error) {
      console.error('Logout error:', error)

      return {
        success: false,
        error: 'Logout failed'
      }
    }
  }
}

export default new AuthService()
