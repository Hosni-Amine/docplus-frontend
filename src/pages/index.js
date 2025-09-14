import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from 'src/auth'

const Home = () => {
  const router = useRouter()
  const auth = useAuth()

  useEffect(() => {
    if (!auth.loading) {
      if (auth.user) {
        // User is authenticated, redirect to dashboard
        router.replace('/dashboards/analytics')
      } else {
        // User is not authenticated, redirect to login
        router.replace('/login')
      }
    }
  }, [auth.loading, auth.user, router])

  return null // This page will redirect immediately
}

export default Home
