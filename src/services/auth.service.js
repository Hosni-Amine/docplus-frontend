import axios from 'axios'
import { API_CONFIG } from 'src/config/api.config'

const API_URL = process.env.NEXT_PUBLIC_API_URL

export const AuthService = {
  async login(email, password) {
    try {
      const response = await axios.post(`${API_URL}/auth/signin`, {
        login: email,
        password
      })

      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'An error occurred during login' }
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
