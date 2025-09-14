// ** React Imports
import { useState } from 'react'

// ** Next Import
import Link from 'next/link'
import { useRouter } from 'next/router'

// ** MUI Components
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import InputAdornment from '@mui/material/InputAdornment'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'

// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Custom Component Import
import AuthLanguageSwitcher from 'src/@core/components/auth/AuthLanguageSwitcher'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Hooks
import { useSettings } from 'src/@core/hooks/useSettings'
import { useAuth } from 'src/hooks/useAuth'

// ** Demo Imports
import FooterIllustrationsV2 from 'src/views/pages/auth/FooterIllustrationsV2'

// ** Styled Components
const RegisterIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  maxHeight: 600,
  marginTop: theme.spacing(12),
  marginBottom: theme.spacing(12),
  [theme.breakpoints.down(1540)]: {
    maxHeight: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxHeight: 500
  }
}))

const RightWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  [theme.breakpoints.up('md')]: {
    maxWidth: 450
  },
  [theme.breakpoints.up('lg')]: {
    maxWidth: 600
  },
  [theme.breakpoints.up('xl')]: {
    maxWidth: 750
  }
}))

const LinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: `${theme.palette.primary.main} !important`
}))

// ** Validation Schema will be created inside the component

const Register = () => {
  // ** States
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // ** Hooks
  const { t, ready, i18n } = useTranslation()
  const theme = useTheme()
  const { settings } = useSettings()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))
  const router = useRouter()
  const { createUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setErrorState] = useState(null)

  // ** Debug translations
  console.log('🔍 Translation Debug:', {
    ready,
    language: i18n.language,
    hasResourceBundle: i18n.hasResourceBundle(i18n.language, 'auth'),
    authKeys: i18n.getResourceBundle(i18n.language, 'auth'),
    titleTranslation: t('auth.register.title'),
    subtitleTranslation: t('auth.register.subtitle'),
    validationTest: t('validation.nameMin', { min: 2 })
  })

  // ** Create validation schema inside component where t is available
  const schema = yup.object().shape({
    fullname: yup
      .string()
      .min(2, t('validation.nameMin', { min: 2 }))
      .max(50, t('validation.nameMax', { max: 50 }))
      .required(t('validation.nameRequired')),
    email: yup.string().email(t('validation.email')).required(t('validation.emailRequired')),
    phone: yup
      .string()
      .matches(/^[\+]?[1-9][\d]{0,15}$/, t('validation.phoneInvalid'))
      .required(t('validation.phoneRequired')),
    password: yup
      .string()
      .min(8, t('validation.passwordMin', { min: 8 }))
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, t('validation.passwordComplex'))
      .required(t('validation.passwordRequired')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password'), null], t('validation.passwordMatch'))
      .required(t('validation.confirmPasswordRequired')),
    address: yup
      .string()
      .min(10, t('validation.addressMin', { min: 10 }))
      .max(200, t('validation.addressMax', { max: 200 }))
      .required(t('validation.addressRequired')),
    role: yup
      .string()
      .oneOf(['USER', 'ADMIN', 'MODERATOR'], t('validation.roleInvalid'))
      .required(t('validation.roleRequired'))
  })

  // ** Form Hook
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    resolver: yupResolver(schema),
    defaultValues: {
      fullname: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      address: '',
      role: 'USER'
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

  // ** Vars
  const { skin } = settings
  const imageSource = skin === 'bordered' ? 'auth-v2-register-illustration-bordered' : 'auth-v2-register-illustration'

  // ** Handlers
  const clearError = () => setErrorState(null)

  const onSubmit = async data => {
    setLoading(true)
    setErrorState(null)

    try {
      // Remove confirmPassword from data before sending
      const { confirmPassword, ...userData } = data

      const result = await createUser(userData)

      console.log('🔍 REGISTER RESULT:', result)

      if (result.success) {
        // Store email and OTP token for verification
        localStorage.setItem('userEmail', userData.email)
        if (result.data?.otpData?.otp_confirmation_token) {
          localStorage.setItem('otpConfirmationToken', result.data.otpData.otp_confirmation_token)
        }
        toast.success('Account created successfully! Please verify your email with the OTP sent.')
        router.push('/pages/auth/verify-email-v1?otpSent=true')
      } else {
        setErrorState(result.error || 'Registration failed')
      }
    } catch (error) {
      setErrorState(error.message || 'An error occurred during registration')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box className='content-right' sx={{ backgroundColor: 'background.paper' }}>
      {!hidden ? (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            borderRadius: '20px',
            justifyContent: 'center',
            backgroundColor: 'customColors.bodyBg',
            margin: theme => theme.spacing(8, 0, 8, 8)
          }}
        >
          <RegisterIllustration
            alt='register-illustration'
            src={`/images/pages/${imageSource}-${theme.palette.mode}.png`}
          />
          <FooterIllustrationsV2 />
        </Box>
      ) : null}
      <RightWrapper>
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
        <Box
          sx={{
            p: [6, 12],
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 400 }}>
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
            <Box sx={{ my: 6 }}>
              <Typography variant='h3' sx={{ mb: 1.5 }}>
                {t('auth.register.title', 'Adventure starts here')} 🚀
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                {t('auth.register.subtitle', 'Make your app management easy and fun!')}
              </Typography>
            </Box>

            {error && (
              <Alert severity='error' sx={{ mb: 4 }}>
                {error}
              </Alert>
            )}

            <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
              {/* Full Name Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='fullname'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      autoFocus
                      label={t('auth.register.fullName')}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.fullname)}
                      helperText={errors.fullname?.message}
                      placeholder={t('auth.register.fullNamePlaceholder')}
                    />
                  )}
                />
              </Box>

              {/* Email Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='email'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.register.email')}
                      type='email'
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.email)}
                      helperText={errors.email?.message}
                      placeholder={t('auth.register.emailPlaceholder')}
                    />
                  )}
                />
              </Box>

              {/* Phone Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='phone'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.register.phone')}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.phone)}
                      helperText={errors.phone?.message}
                      placeholder={t('auth.register.phonePlaceholder')}
                    />
                  )}
                />
              </Box>

              {/* Password Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='password'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.register.password')}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.password)}
                      helperText={errors.password?.message}
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('auth.register.passwordPlaceholder')}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onMouseDown={e => e.preventDefault()}
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              <Icon fontSize='1.25rem' icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Box>

              {/* Confirm Password Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='confirmPassword'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.register.confirmPassword')}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.confirmPassword)}
                      helperText={errors.confirmPassword?.message}
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder={t('auth.register.confirmPasswordPlaceholder')}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onMouseDown={e => e.preventDefault()}
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              <Icon fontSize='1.25rem' icon={showConfirmPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Box>

              {/* Address Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='address'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      fullWidth
                      label={t('auth.register.address')}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.address)}
                      helperText={errors.address?.message}
                      placeholder={t('auth.register.addressPlaceholder')}
                      multiline
                      rows={2}
                    />
                  )}
                />
              </Box>

              {/* Role Field */}
              <Box sx={{ mb: 4 }}>
                <Controller
                  name='role'
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <FormControl fullWidth error={Boolean(errors.role)}>
                      <InputLabel>Role</InputLabel>
                      <Select value={value} onBlur={onBlur} onChange={onChange} label='Role'>
                        <MenuItem value='USER'>User</MenuItem>
                        <MenuItem value='ADMIN'>Admin</MenuItem>
                        <MenuItem value='MODERATOR'>Moderator</MenuItem>
                      </Select>
                      {errors.role && (
                        <Typography variant='caption' color='error' sx={{ mt: 1, ml: 2 }}>
                          {errors.role.message}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Box>

              <Button
                fullWidth
                type='submit'
                variant='contained'
                sx={{ mb: 4 }}
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                {loading ? t('auth.register.loading') : t('auth.register.createAccount')}
              </Button>

              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Typography sx={{ color: 'text.secondary', mr: 2 }}>{t('auth.register.alreadyHaveAccount')}</Typography>
                <Typography component={LinkStyled} href='/login'>
                  {t('auth.register.signInInstead')}
                </Typography>
              </Box>
            </form>
          </Box>
        </Box>
      </RightWrapper>
    </Box>
  )
}

Register.getLayout = page => <BlankLayout>{page}</BlankLayout>
Register.guestGuard = true
Register.authGuard = false

export default Register
