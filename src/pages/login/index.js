// ** React Imports
import { useState } from 'react'

// ** Next Imports
import Link from 'next/link'
import { useRouter } from 'next/router'

// ** MUI Components
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import CardContent from '@mui/material/CardContent'
import { styled, useTheme } from '@mui/material/styles'
import MuiCard from '@mui/material/Card'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown'

// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'

// ** Hooks
import { useAuth } from 'src/auth'
import useBgColor from 'src/@core/hooks/useBgColor'
import { useSettings } from 'src/@core/hooks/useSettings'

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

// ** Validation Schema will be created inside the component

const LoginPage = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // ** Hooks
  const { t, ready, i18n } = useTranslation()
  const auth = useAuth()
  const theme = useTheme()
  const bgColors = useBgColor()
  const { settings } = useSettings()
  const router = useRouter()

  // ** Debug translations
  console.log('🔍 Login Translation Debug:', {
    ready,
    language: i18n.language,
    hasResourceBundle: i18n.hasResourceBundle(i18n.language, 'auth'),
    titleTranslation: t('auth.login.title'),
    subtitleTranslation: t('auth.login.subtitle'),
    validationTest: t('validation.email'),
    newToPlatform: t('auth.login.newToPlatform'),
    createAccount: t('auth.login.createAccount'),
    allTranslations: i18n.getResourceBundle(i18n.language, 'auth')
  })

  // ** Create validation schema inside component where t is available
  const schema = yup.object().shape({
    email: yup.string().email(t('validation.email')).required(t('validation.emailRequired'))
  })

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    resolver: yupResolver(schema),
    defaultValues: {
      email: ''
    }
  })

  // ** Show loading if translations are not ready
  if (!ready) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  const onSubmit = async data => {
    const { email } = data
    try {
      setLoading(true)
      setError('')

      // Store email for OTP verification
      localStorage.setItem('userEmail', email)

      const result = await auth.requestOTP(email)

      if (result.success) {
        // Store OTP token if provided
        if (result.data?.otp_confirmation_token) {
          localStorage.setItem('otpConfirmationToken', result.data.otp_confirmation_token)
        }

        // Redirect to OTP verification page
        router.push('/pages/auth/verify-email-v1?login=true')
      } else {
        setError(result.error || t('auth.login.error'))
      }
    } catch (error) {
      setError(error.message || t('auth.login.error'))
    } finally {
      setLoading(false)
    }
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
              
            </Box>
            <Box sx={{ mb: 6 }}>
              <Typography variant='h4' sx={{ mb: 1.5 }}>
                {t('auth.login.title')} 👋🏻
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>{t('auth.login.subtitle')}</Typography>
            </Box>
            <Alert icon={false} sx={{ py: 3, mb: 6, ...bgColors.primaryLight, '& .MuiAlert-message': { p: 0 } }}>
              <Typography variant='body2' sx={{ color: 'primary.main' }}>
                {t('auth.login.noPasswordLogin')}
              </Typography>
            </Alert>
            <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
              <Controller
                name='email'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CustomTextField
                    fullWidth
                    autoFocus
                    type='email'
                    autoComplete='email'
                    label={t('auth.login.email')}
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    placeholder={t('auth.login.emailPlaceholder')}
                    error={Boolean(errors.email)}
                    sx={{ mb: 4 }}
                    {...(errors.email && { helperText: errors.email.message })}
                  />
                )}
              />

              {error && (
                <Alert severity='error' sx={{ mb: 4 }}>
                  {error}
                </Alert>
              )}
              <Button fullWidth type='submit' variant='contained' disabled={loading} sx={{ mb: 4 }}>
                {loading ? t('auth.login.loading') : t('auth.login.sendOtp')}
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Typography sx={{ color: 'text.secondary', mr: 2 }}>{t('auth.login.newToPlatform')}</Typography>
                <Typography component={LinkStyled} href='/register'>
                  {t('auth.login.createAccount')}
                </Typography>
              </Box>
            </form>
          </CardContent>
        </Card>
      </AuthIllustrationV1Wrapper>
    </Box>
  )
}
LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
LoginPage.guestGuard = true

export default LoginPage
