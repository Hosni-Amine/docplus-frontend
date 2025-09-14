import axios from 'axios'
import { API_CONFIG } from 'src/config/api.config'

const API_URL = process.env.NEXT_PUBLIC_API_URL

export const AuthService = {
  async login(email, password) {
    try {
      const response = await axios.post(`${API_URL}/api/user`, {
        login: email,
        password
      })

      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'An error occurred during login' }
    }
  },

  async createUser(userData) {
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

      const response = await axios.post(`${API_URL}/api/user`, sanitizedData)

      // Automatically request OTP after successful user creation
      try {
        console.log('🔄 Auto-requesting OTP after user creation...')

        const otpResponse = await axios.post(`${API_URL}/api/auth/request-otp`, {
          email: sanitizedData.email
        })
        console.log('✅ Auto OTP request successful:', otpResponse.data)

        return {
          success: true,
          data: {
            ...response.data,
            otpData: otpResponse.data
          },
          message: 'User created successfully and OTP sent'
        }
      } catch (otpError) {
        console.error('⚠️ Auto OTP request failed:', otpError.response?.data || otpError.message)

        // Still return success for user creation, but note OTP failed
        return {
          success: true,
          data: response.data,
          message: 'User created successfully, but OTP sending failed'
        }
      }
    } catch (error) {
      console.error('User creation error:', error)

      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create user'
      }
    }
  },

  async verifyOTP(email, otpCode, otpConfirmationToken) {
    try {
      console.log('🔐 VERIFY OTP API CALL:')
      console.log('URL:', `${API_URL}/api/auth/verify-otp`)
      console.log('Data:', { email, otp_code: otpCode, otp_confirmation_token: otpConfirmationToken })

      // Use the exact format the backend expects
      const requestData = {
        email: email,
        otp_code: String(otpCode), // Ensure OTP code is a string
        otp_confirmation_token: otpConfirmationToken
      }

      console.log('🔍 Sending exact backend format:', requestData)

      const response = await axios.post(`${API_URL}/api/auth/verify-otp`, requestData)

      console.log('✅ OTP VERIFICATION RESPONSE:', response.data)

      return {
        success: true,
        data: response.data,
        message: 'OTP verified successfully'
      }
    } catch (error) {
      console.error('❌ OTP VERIFICATION ERROR:', error.response?.data || error.message)
      console.error('Error status:', error.response?.status)
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })

      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to verify OTP'
      }
    }
  },

  async requestOTP(email) {
    try {
      console.log('📧 REQUEST OTP API CALL:')
      console.log('URL:', `${API_URL}/api/auth/request-otp`)
      console.log('Email:', email)

      const response = await axios.post(`${API_URL}/api/auth/request-otp`, {
        email: email
      })

      console.log('✅ OTP REQUEST RESPONSE:', response.data)
      console.log('🔍 OTP Token from response:', response.data?.otp_confirmation_token)
      console.log('🔍 Full response structure:', JSON.stringify(response.data, null, 2))

      return {
        success: true,
        data: response.data,
        message: 'OTP sent successfully'
      }
    } catch (error) {
      console.error('❌ OTP REQUEST ERROR:', error.response?.data || error.message)
      console.error('Error status:', error.response?.status)
      console.error('Error config:', error.config)

      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to request OTP'
      }
    }
  },

  async forgotPassword(email) {
    try {
      console.log('Sending request with email:', email)
      const url = `${API_CONFIG.BASE_URL}/api/auth/request-reset-password`
      console.log('Request URL:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      })

      const responseText = await response.text()

      let data
      try {
        data = JSON.parse(responseText)
      } catch (e) {
        console.error('Failed to parse response as JSON:', e)
        throw new Error('Invalid server response')
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send reset password email')
      }

      return data
    } catch (error) {
      console.error('Service error:', error)
      throw error
    }
  },

  async resetPassword(token, password) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/reset-password`, {
        method: 'PATCH',
        headers: API_CONFIG.HEADERS,
        body: JSON.stringify({
          token,
          password
        })
      })

      console.log('Reset Password Response:', response)
      const data = await response.json()
      console.log('Reset Password Data:', data)

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      return data
    } catch (error) {
      console.error('Reset Password Service error:', error)
      throw error
    }
  }
}

export default AuthService
