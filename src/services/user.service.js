// ** Axios Imports
import axios from 'axios'

// ** API Configuration

// ** User Service
class UserService {
  // ** Get current user profile
  async getCurrentUser() {
    try {
      console.log('👤 FETCHING CURRENT USER...')

      const response = await axios.get('/api/user/me', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('✅ USER FETCHED SUCCESSFULLY:', response.data)

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ GET CURRENT USER ERROR:', error)
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      })

      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to fetch user data'
      }
    }
  }

  // ** Update user profile
  async updateUser(userData) {
    try {
      console.log('👤 UPDATING USER PROFILE...')

      const response = await axios.put('/api/user/me', userData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('✅ USER UPDATED SUCCESSFULLY:', response.data)

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ UPDATE USER ERROR:', error)
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      })

      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to update user data'
      }
    }
  }
}

export default new UserService()
