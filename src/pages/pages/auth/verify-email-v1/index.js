// ** React Imports
import { useState, useEffect, useCallback, useRef } from 'react'

// ** Next Import
import Link from 'next/link'
import { useRouter } from 'next/router'

// ** MUI Components
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import CardContent from '@mui/material/CardContent'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import { styled, useTheme } from '@mui/material/styles'
import MuiCard from '@mui/material/Card'

// ** Third Party Imports
import { useForm, Controller } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

// ** Hooks
import { useAuth } from 'src/hooks/useAuth'

// ** Custom Component Import
import AuthLanguageSwitcher from 'src/@core/components/auth/AuthLanguageSwitcher'

// ** Configs
import themeConfig from 'src/configs/themeConfig'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Demo Imports
import AuthIllustrationV1Wrapper from 'src/views/pages/auth/AuthIllustrationV1Wrapper'

// ** Styled Components
const Card = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '25rem' }
}))

const LinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: `${theme.palette.primary.main} !important`
}))

const VerifyEmailV1 = () => {
  // ** States
  const [email, setEmail] = useState('')
  const [otpConfirmationToken, setOtpConfirmationToken] = useState('')
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes in seconds
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState('')
  const [lastRequestTime, setLastRequestTime] = useState(0)
  const hasRequestedOTP = useRef(false)

  // ** Hooks
  const { t, ready } = useTranslation()
  const theme = useTheme()
  const router = useRouter()
  const { verifyOTP, requestOTP } = useAuth()

  // ** Form Hook
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm({
    defaultValues: {
      otpCode: ''
    }
  })

  const otpCode = watch('otpCode')

  // ** Request OTP function
  const handleRequestOTP = useCallback(
    async userEmail => {
      // Throttle requests - prevent multiple requests within 5 seconds
      const now = Date.now()
      if (now - lastRequestTime < 5000) {
        console.log('⏳ OTP request throttled - too soon')

        return
      }

      try {
        setLastRequestTime(now)
        setIsResending(true)
        setError('')

        const result = await requestOTP(userEmail)

        if (result.success) {
          const token = result.data?.otp_confirmation_token || ''
          setOtpConfirmationToken(token)

          // Store token in localStorage for persistence
          if (token) {
            localStorage.setItem('otpConfirmationToken', token)
          }
          setTimeLeft(300) // Reset timer to 5 minutes
          toast.success('OTP sent successfully!')
        } else {
          setError(result.error || 'Failed to send OTP')
        }
      } catch (error) {
        setError(error.message || 'Failed to send OTP')
      } finally {
        setIsResending(false)
      }
    },
    [requestOTP, lastRequestTime]
  )

  // ** Timer effect
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)

      return () => clearTimeout(timer)
    }
  }, [timeLeft])

  // ** Get email from URL params or localStorage
  useEffect(() => {
    const emailFromQuery = router.query.email
    const emailFromStorage = localStorage.getItem('userEmail')
    const tokenFromStorage = localStorage.getItem('otpConfirmationToken')
    const userEmail = emailFromQuery || emailFromStorage || 'user@example.com'

    setEmail(userEmail)

    // Set token if available from registration
    if (tokenFromStorage) {
      setOtpConfirmationToken(tokenFromStorage)
    }

    // Auto-request OTP on page load (only if not already sent and not already requested)
    if (userEmail && !router.query.otpSent && !router.query.login && !hasRequestedOTP.current) {
      hasRequestedOTP.current = true
      handleRequestOTP(userEmail)
    }
  }, [router.query.email, router.query.otpSent, router.query.login, handleRequestOTP])

  // ** Show loading if translations are not ready
  if (!ready) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  // ** Verify OTP function
  const onSubmit = async data => {
    try {
      setError('')

      // Validate token before verification
      console.log('🔍 OTP Token Debug:', {
        token: otpConfirmationToken,
        tokenLength: otpConfirmationToken?.length,
        email: email,
        otpCode: data.otpCode,
        otpCodeType: typeof data.otpCode,
        otpCodeLength: data.otpCode?.length,
        otpCodeTrimmed: data.otpCode?.trim()
      })

      if (!otpConfirmationToken) {
        setError('No OTP token found. Requesting new OTP...')

        // Automatically request a new OTP
        await handleRequestOTP(email)

        return
      }

      if (otpConfirmationToken.length < 36) {
        console.warn('⚠️ Token too short:', otpConfirmationToken)
        setError('Invalid OTP token format. Please request a new OTP.')

        return
      }

      const result = await verifyOTP(email, data.otpCode.trim(), otpConfirmationToken)

      console.log('🔍 OTP Verification Result:', result)

      if (result.success) {
        toast.success('Email verified successfully!')

        // Store JWT token if provided
        if (result.data?.token) {
          localStorage.setItem('accessToken', result.data.token)
        }

        // Store user data if provided
        if (result.data?.user) {
          console.log('✅ Storing user data from backend:', result.data.user)
          localStorage.setItem('userData', JSON.stringify(result.data.user))
        } else {
          // If no user data in response, create a basic user object
          console.log('⚠️ No user data from backend, creating basic user object')

          const basicUser = {
            email: email,
            id: Date.now(), // Temporary ID
            name: email.split('@')[0], // Use email prefix as name
            verified: true
          }
          localStorage.setItem('userData', JSON.stringify(basicUser))
        }

        // Clear OTP-related data
        localStorage.removeItem('otpConfirmationToken')

        // Force page reload to refresh auth context
        window.location.href = '/'
      } else {
        setError(result.error || 'Invalid OTP code')
      }
    } catch (error) {
      setError(error.message || 'Failed to verify OTP')
    }
  }

  // ** Format time display
  const formatTime = seconds => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60

    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <Box className='content-center'>
      {/* Language Switcher */}
      <Box
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 1
        }}
      >
        <AuthLanguageSwitcher />
      </Box>
      <AuthIllustrationV1Wrapper>
        <Card>
          <CardContent sx={{ p: theme => `${theme.spacing(10.5, 8, 8)} !important` }}>
            <Box sx={{ mb: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width={34} viewBox='0 0 32 22' fill='none' xmlns='http://www.w3.org/2000/svg'>
                <path
                  fillRule='evenodd'
                  clipRule='evenodd'
                  fill={theme.palette.primary.main}
                  d='M0.00172773 0V6.85398C0.00172773 6.85398 -0.133178 9.01207 1.98092 10.8388L13.6912 21.9964L19.7809 21.9181L18.8042 9.88248L16.4951 7.17289L9.23799 0H0.00172773Z'
                />
                <path
                  fill='#161616'
                  opacity={0.06}
                  fillRule='evenodd'
                  clipRule='evenodd'
                  d='M7.69824 16.4364L12.5199 3.23696L16.5541 7.25596L7.69824 16.4364Z'
                />
                <path
                  fill='#161616'
                  opacity={0.06}
                  fillRule='evenodd'
                  clipRule='evenodd'
                  d='M8.07751 15.9175L13.9419 4.63989L16.5849 7.28475L8.07751 15.9175Z'
                />
                <path
                  fillRule='evenodd'
                  clipRule='evenodd'
                  fill={theme.palette.primary.main}
                  d='M7.77295 16.3566L23.6563 0H32V6.88383C32 6.88383 31.8262 9.17836 30.6591 10.4057L19.7824 22H13.6938L7.77295 16.3566Z'
                />
              </svg>
              <Typography variant='h3' sx={{ ml: 2.5, fontWeight: 700 }}>
                {themeConfig.templateName}
              </Typography>
            </Box>

            <Box sx={{ mb: 6 }}>
              <Typography variant='h4' sx={{ mb: 1.5 }}>
                {router.query.login ? t('auth.otp.verifyLogin.title') : t('auth.otp.verifyEmail.title')}
              </Typography>
              <Typography sx={{ color: 'text.secondary', mb: 2 }}>
                {router.query.login ? t('auth.otp.verifyLogin.subtitle') : t('auth.otp.verifyEmail.subtitle')}
              </Typography>
              <Typography sx={{ color: 'primary.main', fontWeight: 600 }}>{email}</Typography>
            </Box>

            {error && (
              <Alert severity='error' sx={{ mb: 4 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='otpCode'
                  control={control}
                  rules={{
                    required: 'OTP code is required',
                    pattern: {
                      value: /^\d{6}$/,
                      message: 'Please enter a valid 6-digit code'
                    }
                  }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.otp.verifyEmail.otpPlaceholder')}
                      value={value}
                      onBlur={onBlur}
                      onChange={e => {
                        // Only allow numbers and max 6 digits
                        const numericValue = e.target.value.replace(/\D/g, '').slice(0, 6)
                        onChange(numericValue)
                      }}
                      error={Boolean(errors.otpCode)}
                      helperText={errors.otpCode?.message}
                      placeholder='123456'
                      inputProps={{
                        maxLength: 6,
                        style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }
                      }}
                    />
                  )}
                />
              </Box>

              <Button
                fullWidth
                type='submit'
                variant='contained'
                disabled={!otpCode || otpCode.length !== 6}
                sx={{ mb: 3 }}
              >
                {t('auth.otp.verifyEmail.verify')}
              </Button>
            </form>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ color: 'text.secondary' }}>Didn't receive the code?</Typography>
              <Button
                variant='text'
                onClick={() => handleRequestOTP(email)}
                disabled={isResending || timeLeft > 0}
                startIcon={isResending && <CircularProgress size={16} />}
              >
                {isResending ? t('auth.otp.verifyEmail.resending') : t('auth.otp.verifyEmail.resendOtp')}
              </Button>
            </Box>

            {timeLeft > 0 && (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {t('auth.otp.verifyEmail.timeLeft')} {formatTime(timeLeft)}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </AuthIllustrationV1Wrapper>
    </Box>
  )
}
VerifyEmailV1.getLayout = page => <BlankLayout>{page}</BlankLayout>
VerifyEmailV1.authGuard = false

export default VerifyEmailV1
