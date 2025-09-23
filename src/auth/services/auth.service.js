import axiosInstance from 'src/configs/axios.config'
import { AUTH_CONFIG } from '../config'

class AuthService {
  async getCurrentUser() {
    try {
      const response = await axiosInstance.get(AUTH_CONFIG.endpoints.me)

      return response.data
    } catch (error) {
      console.error('Get current user error:', error)
      throw new Error(error?.message || 'Failed to fetch user data')
    }
  }

  async requestOTP(email) {
    try {
      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.requestOTP, {
        email: email
      })

      return response.data
    } catch (error) {
      throw new Error(error?.message || 'Failed to send OTP')
    }
  }

  async verifyOTP(email, otpCode, otpConfirmationToken) {
    try {
      const response = await axiosInstance.post(AUTH_CONFIG.endpoints.verifyOTP, {
        email: email,
        otp_code: String(otpCode),
        otp_confirmation_token: otpConfirmationToken
      })

      return response.data
    } catch (error) {
      throw new Error(error?.message || 'Failed to verify OTP')
    }
  }
}

export default new AuthService()
