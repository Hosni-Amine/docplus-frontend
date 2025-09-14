// ** React Imports
import { useState, useEffect } from 'react'

// ** Service Imports
import UserService from 'src/services/user.service'

// ** Custom Hook for User Data
const useUser = () => {
  // ** State
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ** Fetch user data
  const fetchUser = async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await UserService.getCurrentUser()

      if (result.success) {
        setUser(result.data.user)
      } else {
        setError(result.error)
        setUser(null)
      }
    } catch (err) {
      setError(err.message)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  // ** Update user data
  const updateUser = async userData => {
    try {
      setLoading(true)
      setError(null)

      const result = await UserService.updateUser(userData)

      if (result.success) {
        setUser(result.data.user)

        return { success: true, data: result.data }
      } else {
        setError(result.error)

        return { success: false, error: result.error }
      }
    } catch (err) {
      setError(err.message)

      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  // ** Refresh user data
  const refreshUser = () => {
    fetchUser()
  }

  // ** Auto-fetch user data on mount
  useEffect(() => {
    fetchUser()
  }, [])

  return {
    user,
    loading,
    error,
    fetchUser,
    updateUser,
    refreshUser
  }
}

export default useUser
