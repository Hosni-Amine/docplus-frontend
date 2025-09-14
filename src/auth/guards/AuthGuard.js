/**
 * Authentication Guard
 * Protects routes that require authentication
 */

import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../context/AuthContext'
import { AUTH_CONFIG } from '../config'

const AuthGuard = ({ children, fallback = null }) => {
  const { user, loading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!router.isReady || loading) {
      return
    }

    // Check if user is not authenticated
    if (!isAuthenticated) {
      const returnUrl = router.asPath !== '/' ? router.asPath : undefined

      router.replace({
        pathname: AUTH_CONFIG.routes.login,
        query: returnUrl ? { returnUrl } : {}
      })
    }
  }, [router, loading, isAuthenticated])

  // Show loading state
  if (loading) {
    return fallback
  }

  // Show fallback if not authenticated
  if (!isAuthenticated) {
    return fallback
  }

  return <>{children}</>
}

export default AuthGuard
