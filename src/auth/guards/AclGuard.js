/**
 * Access Control List Guard
 * Protects routes based on user permissions and roles
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../context/AuthContext'
import { buildAbilityFor, defaultACLObj } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import getHomeRoute from 'src/layouts/components/acl/getHomeRoute'
import NotAuthorized from 'src/pages/401'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import Spinner from 'src/@core/components/spinner'

const AclGuard = ({ children, aclAbilities = defaultACLObj, guestGuard = false, authGuard = true }) => {
  const { user, loading, isAuthenticated } = useAuth()
  const router = useRouter()
  const [ability, setAbility] = useState(null)

  // Build ability based on user role
  useEffect(() => {
    if (user && user.role && !guestGuard) {
      const userAbility = buildAbilityFor(user.role, aclAbilities.subject)
      setAbility(userAbility)

      // Redirect to home route if on root path
      if (router.route === '/') {
        const homeRoute = getHomeRoute(user.role)
        router.replace(homeRoute)
      }
    }
  }, [user, guestGuard, router, aclAbilities.subject])

  // Show loading state
  if (loading) {
    return <Spinner />
  }

  // Handle guest routes or error pages
  if (guestGuard || router.route === '/404' || router.route === '/500' || !authGuard) {
    if (isAuthenticated && ability) {
      return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
    } else {
      return <>{children}</>
    }
  }

  // Check if user has required permissions
  if (ability && isAuthenticated && ability.can(aclAbilities.action, aclAbilities.subject)) {
    if (router.route === '/') {
      return <Spinner />
    }

    return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
  }

  // Show loading while ability is being built or user is being loaded
  if (!ability && isAuthenticated) {
    return <Spinner />
  }

  // Show not authorized page only if user is authenticated but doesn't have permission
  if (isAuthenticated && ability && !ability.can(aclAbilities.action, aclAbilities.subject)) {
    return (
      <BlankLayout>
        <NotAuthorized />
      </BlankLayout>
    )
  }

  // Show loading for all other cases (user not loaded yet)
  return <Spinner />
}

export default AclGuard
