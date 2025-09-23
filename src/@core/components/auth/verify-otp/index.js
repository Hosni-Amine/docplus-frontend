// ** MUI Components
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Component Import
import TextField from '@mui/material/TextField'

// ** Third Party Imports
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

const VerifyOTPComponent = ({
  email,
  onOTPVerified,
  onResendOTP,
  resendCooldown,
  onBackToLogin,
  loading,
  error,
  onError,
  methods
}) => {
  const { t } = useTranslation()

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = methods

  // ** Handle Back to Login
  const handleBackToLogin = () => {
    reset()
    onError('')
    onBackToLogin()
  }

  return (
    <>
      <Box sx={{ mb: 6 }}>
        <Typography variant='h4' sx={{ mb: 1.5 }}>
          {t('form.verify-your-email')}
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 2 }}>
          {t('form.we-sent-a-6-digit-code-to-your-email')}
        </Typography>
        <Typography sx={{ color: 'primary.main', fontWeight: 600 }}>{email}</Typography>
      </Box>

      <form onSubmit={handleSubmit(onOTPVerified)}>
        <Box sx={{ mb: 4 }}>
          <Controller
            name='otp'
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                fullWidth
                label={t('form.otp-label')}
                value={value}
                onBlur={onBlur}
                onChange={e => {
                  // Only allow numbers and max 6 digits
                  const numericValue = e.target.value.replace(/\D/g, '').slice(0, 6)
                  onChange(numericValue)
                }}
                error={Boolean(errors.otp)}
                helperText={errors.otp?.message}
                placeholder={t('form.otp-placeholder')}
                inputProps={{
                  maxLength: 6,
                  style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }
                }}
              />
            )}
          />
        </Box>
        {error && (
          <Alert severity='error' sx={{ mb: 4 }}>
            {error}
          </Alert>
        )}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2
          }}
        >
          <Button fullWidth type='submit' variant='contained' disabled={loading} sx={{ mb: 3 }}>
            {loading ? <CircularProgress size={20} /> : t('form.verify-text')}
          </Button>
          <Button
            fullWidth
            variant='text'
            onClick={handleBackToLogin}
            sx={{ color: 'text.secondary', border: '1px solid', borderColor: 'divider' }}
          >
            {t('common.back')}
          </Button>
        </Box>
      </form>

      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 6, mb: 4 }}></Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography sx={{ color: 'text.secondary', py: 2 }}>{t('form.dont-receive-code')}</Typography>
        <Button variant='text' onClick={onResendOTP} disabled={resendCooldown > 0}>
          {resendCooldown > 0 ? t('form.time-left-text') + ' ' + resendCooldown : t('form.resend-otp')}
        </Button>
      </Box>
    </>
  )
}

export default VerifyOTPComponent
