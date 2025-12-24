// ** React Imports
import React, { useState, useEffect } from 'react'

// ** Next Imports
import { useRouter } from 'next/router'

// ** MUI Components
import Box from '@mui/material/Box'
import CardContent from '@mui/material/CardContent'
import { styled, useTheme } from '@mui/material/styles'
import MuiCard from '@mui/material/Card'
import Typography from '@mui/material/Typography'

// ** Custom Component Import
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown'

// ** Third Party Imports
import { useTranslation } from 'react-i18next'

// ** Hooks
import { useAuth } from 'src/auth'
import { useSettings } from 'src/@core/hooks/useSettings'

// ** Auth Config
import { AUTH_CONFIG } from 'src/auth/config'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Demo Imports
import AuthIllustrationV1Wrapper from 'src/views/pages/auth/AuthIllustrationV1Wrapper'

// ** Components
import SendOTPComponent from 'src/@core/components/auth/send-otp'
import VerifyOTPComponent from 'src/@core/components/auth/verify-otp'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

const Card = styled(MuiCard)(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '25rem' }
}))

// ** Authentication Steps
const AUTH_STEPS = {
  SEND_OTP: 'send_otp',
  VERIFY_OTP: 'verify_otp'
}

const LoginPage = () => {
  // ** State Management
  const [currentStep, setCurrentStep] = useState(AUTH_STEPS.SEND_OTP)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  // ** Hooks
  const { t } = useTranslation()
  const auth = useAuth()
  const theme = useTheme()
  const { settings } = useSettings()
  const router = useRouter()

  // ** Validation Schema
  const schema = yup.object().shape({
    otp: yup
      .string()
      .required(t('validation.otpRequired'))
      .length(6, t('validation.otpLength'))
      .matches(/^\d{6}$/, t('validation.otpNumeric')),
    email: yup.string().email(t('validation.email')).required(t('validation.emailRequired')),
    otpConfirmationToken: yup.string().required(t('validation.otpConfirmationTokenRequired'))
  })

  const methods = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      otp: '',
      email: '',
      otpConfirmationToken: ''
    }
  })

  // ** Handle Send OTP
  const handleSendOTP = async () => {
    try {
      setLoading(true)
      setError('')
      const isValid = await methods.trigger('email')
      if (!isValid) {
        return
      }
      const result = await auth.requestOTP(methods.getValues('email'))
      if (result.otp_confirmation_token) {
        methods.setValue('otpConfirmationToken', result.otp_confirmation_token)
        setCurrentStep(AUTH_STEPS.VERIFY_OTP)
      } else {
        setError(t('form.send-otp-failed-try-again'))
      }
    } catch (error) {
      setError(t('form.send-otp-failed-try-again'))
    } finally {
      setLoading(false)
    }
  }

  // ** Handle Verify OTP
  const handleVerifyOTP = async data => {
    const { email, otp, otpConfirmationToken } = data
    try {
      setLoading(true)
      setError('')
      const result = await auth.verifyOTP(email, otp, otpConfirmationToken)
      if (result.success) {
        console.log('result', result)
        router.push('/')
      } else {
        setError(t('form.invalid-otp'))
      }
    } catch (error) {
      setError(t('form.invalid-otp'))
    } finally {
      setLoading(false)
    }
  }

  // ** Handle Resend OTP
  const handleResendOTP = async () => {
    setResendCooldown(30)
    await handleSendOTP()
  }

  // ** Countdown Effect
  useEffect(() => {
    let interval = null
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown(resendCooldown => {
          if (resendCooldown <= 1) {
            return 0
          }

          return resendCooldown - 1
        })
      }, 1000)
    } else if (resendCooldown === 0) {
      clearInterval(interval)
    }

    return () => clearInterval(interval)
  }, [resendCooldown])

  // ** Handle Back to Login
  const handleBackToLogin = () => {
    setCurrentStep(AUTH_STEPS.SEND_OTP)
    methods.reset()
    setError('')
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
        <LanguageDropdown settings={settings} saveSettings={() => {}} />
      </Box>

      <AuthIllustrationV1Wrapper>
        <Card>
          <CardContent sx={{ p: theme => `${theme.spacing(10.5, 8, 6)} !important` }}>
            {/* Logo */}
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            </Box>
            <Box sx={{ mb: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant='h4' sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}>
                {t('common.app-name')}
              </Typography>
            </Box>

            {/* Step Content */}
            {currentStep === AUTH_STEPS.SEND_OTP ? (
              <SendOTPComponent
                resendCooldown={resendCooldown}
                onOTPSent={handleSendOTP}
                loading={loading}
                error={error}
                onError={setError}
                methods={methods}
              />
            ) : (
              <VerifyOTPComponent
                resendCooldown={resendCooldown}
                email={methods.getValues('email')}
                onOTPVerified={handleVerifyOTP}
                onResendOTP={handleResendOTP}
                onBackToLogin={handleBackToLogin}
                loading={loading}
                error={error}
                onError={setError}
                methods={methods}
              />
            )}
          </CardContent>
        </Card>
      </AuthIllustrationV1Wrapper>
    </Box>
  )
}

LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
LoginPage.guestGuard = true

export default LoginPage
