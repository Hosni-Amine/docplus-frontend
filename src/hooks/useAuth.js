import { useContext } from 'react'
import { AuthContext } from 'src/context/AuthContext'
import AuthService from 'src/services/auth.service'

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  const login = async (email, password) => {
    try {
      const response = await AuthService.login(email, password)

      if (response.status === 200) {
        // Update context and storage
        context.setUser(response.user)
        window.localStorage.setItem('accessToken', response.token)
        window.localStorage.setItem('userData', JSON.stringify(response.user))
        
        return { success: true, data: response }
      }

      return {
        success: false,
        error: response.message
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'An error occurred during login'
      }
    }
  }

  return {
    ...context,
    login
  }
}

export default useAuth
