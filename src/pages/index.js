import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from 'src/auth'

const Home = () => {
  const router = useRouter()
  const auth = useAuth()

  useEffect(() => {
    if (!auth.loading) {
      console.log(auth.user?.role)
      if (auth.user?.role === 'ADMIN') {
        router.replace('/apps/user/list')
      } else if (auth.user?.role === 'VALIDATEUR') {
        router.replace('/apps/formulaire/list')
      } else if (auth.user?.role === 'DEMANDEUR') {
        router.replace('/apps/formulaire/list')
      } else {
        // User is not authenticated, redirect to login
        router.replace('/login')
      }
    }
  }, [auth.loading, auth.user, router])

  return null // This page will redirect immediately
}

export default Home
