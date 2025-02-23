import { useEffect } from 'react'
import { useRouter } from 'next/router'

const ConfirmPage = () => {
  const router = useRouter()
  const { token } = router.query

  useEffect(() => {
    if (token) {
      // Store the token temporarily
      localStorage.setItem('confirmationToken', token)

      // Redirect to reset password page
      router.push('/reset-password')
    }
  }, [token, router])

  return <div>Redirecting to password setup...</div>
}

export default ConfirmPage
