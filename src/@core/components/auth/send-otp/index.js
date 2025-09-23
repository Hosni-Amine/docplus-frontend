// ** MUI Components
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Third Party Imports
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

// ** Hooks
import useBgColor from 'src/@core/hooks/useBgColor'

const SendOTPComponent = ({ onOTPSent, loading, error, methods }) => {
  const { t } = useTranslation()
  const bgColors = useBgColor()

  const {
    control,
    formState: { errors }
  } = methods

  return (
    <>
      <Box sx={{ mb: 6 }}>
        <Typography variant='h4' sx={{ mb: 1.5 }}>
          {t('common.Login')}
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>{t('form.welcome-back-signin')}</Typography>
      </Box>

      <Alert
        icon={false}
        sx={{
          py: 3,
          mb: 6,
          ...bgColors.primaryLight,
          '& .MuiAlert-message': { p: 0 }
        }}
      >
        <Typography variant='body2' sx={{ color: 'primary.main' }}>
          {t('form.verification-code-email')}
        </Typography>
      </Alert>

      <form>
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
              label={t('common.email')}
              value={value}
              onBlur={onBlur}
              onChange={e => {
                onChange(e.target.value)
                methods.trigger('email')
              }}
              placeholder={t('form.enter-email-placeholder')}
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

        <Button fullWidth type='button' variant='contained' disabled={loading} sx={{ mb: 4 }} onClick={onOTPSent}>
          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} />
              {t('common.loading')}
            </Box>
          ) : (
            t('form.send-otp')
          )}
        </Button>
      </form>
    </>
  )
}

export default SendOTPComponent
