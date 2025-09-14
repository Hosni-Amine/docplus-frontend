/**
 * Guest Guard
 * Protects routes that should only be accessible to unauthenticated users
 */

import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../context/AuthContext'
import { AUTH_CONFIG } from '../config'

const GuestGuard = ({ children, fallback = null }) => {
  const { user, loading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!router.isReady || loading) {
      return
    }

    // Redirect authenticated users to home
    if (isAuthenticated) {
      router.replace(AUTH_CONFIG.routes.home)
    }
  }, [router, loading, isAuthenticated])

  // Show loading state
  if (loading) {
    return fallback
  }

  // Show fallback if authenticated
  if (isAuthenticated) {
    return fallback
  }

  return <>{children}</>
}

export default GuestGuard
