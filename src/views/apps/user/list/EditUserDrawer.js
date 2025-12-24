// ** React Imports
import { useState, useEffect } from 'react'

// ** MUI Imports
import Drawer from '@mui/material/Drawer'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import { styled } from '@mui/material/styles'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Third Party Imports
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm, Controller } from 'react-hook-form'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** API Import
import axiosInstance from 'src/configs/axios.config'

const showErrors = (field, valueLen, min) => {
  if (valueLen === 0) {
    return `${field} field is required`
  } else if (valueLen > 0 && valueLen < min) {
    return `${field} must be at least ${min} characters`
  } else {
    return ''
  }
}

const Header = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(6),
  justifyContent: 'space-between'
}))

const schema = yup.object().shape({
  email: yup.string().email().required(),
  phone: yup
    .string()
    .matches(/^[0-9]+$/, 'Veuillez entrer un numéro de téléphone valide (chiffres uniquement)')
    .min(8, 'Le numéro de téléphone doit contenir au moins 8 chiffres')
    .required('Le numéro de téléphone est requis'),
  fullName: yup
    .string()
    .min(3, obj => showErrors('Full Name', obj.value.length, obj.min))
    .required()
})

const EditUserDrawer = props => {
  // ** Props
  const { open, toggle, user, onUserUpdated } = props

  // ** State
  const [role, setRole] = useState('DEMANDEUR')
  const [loading, setLoading] = useState(false)

  const {
    reset,
    control,
    setValue,
    setError,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: '',
      fullName: '',
      phone: ''
    },
    mode: 'onChange',
    resolver: yupResolver(schema)
  })

  // ** Update form when user changes
  useEffect(() => {
    if (user && open) {
      setValue('email', user.email || '')
      setValue('fullName', user.fullname || '')
      setValue('phone', user.phone || '')
      setRole(user.role || 'DEMANDEUR')
    }
  }, [user, open, setValue])

  const onSubmit = async data => {
    if (!user || !user._id) {
      console.error('No user selected for editing')

      return
    }

    try {
      setLoading(true)

      const response = await axiosInstance.patch('/api/user', {
        id: user._id,
        email: data.email,
        fullname: data.fullName,
        phone: data.phone,
        role: role
      })

      if (response.data && response.data.status === 200) {
        toggle()
        reset()
        setRole('DEMANDEUR')

        // Call the callback to refresh the user list
        if (onUserUpdated) {
          onUserUpdated()
        }
      } else if (response.data && response.data.status === 400) {
        setError('email', {
          message: response.data.message || 'Email already exists'
        })
      } else {
        console.error('Error updating user:', response.data)
      }
    } catch (error) {
      console.error('Error updating user:', error)
      if (error.response?.data?.status === 400) {
        setError('email', {
          message: error.response.data.message || 'Email already exists'
        })
      } else {
        setError('email', {
          message: 'An error occurred while updating the user'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setRole('DEMANDEUR')
    setValue('phone', '')
    toggle()
    reset()
  }

  if (!user) {
    return null
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <Header>
        <Typography variant='h5'>Modifier l'utilisateur</Typography>
        <IconButton
          size='small'
          onClick={handleClose}
          sx={{
            p: '0.438rem',
            borderRadius: 1,
            color: 'text.primary',
            backgroundColor: 'action.selected',
            '&:hover': {
              backgroundColor: theme => `rgba(${theme.palette.customColors.main}, 0.16)`
            }
          }}
        >
          <Icon icon='tabler:x' fontSize='1.125rem' />
        </IconButton>
      </Header>
      <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name='fullName'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <CustomTextField
                fullWidth
                value={value}
                sx={{ mb: 4 }}
                label='Nom complet'
                onChange={onChange}
                placeholder='Jean Dupont'
                error={Boolean(errors.fullName)}
                {...(errors.fullName && { helperText: errors.fullName.message })}
              />
            )}
          />
          <Controller
            name='email'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <CustomTextField
                fullWidth
                type='email'
                label='Email'
                value={value}
                sx={{ mb: 4 }}
                onChange={onChange}
                error={Boolean(errors.email)}
                placeholder='jean.dupont@email.com'
                {...(errors.email && { helperText: errors.email.message })}
              />
            )}
          />
          <Controller
            name='phone'
            control={control}
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <CustomTextField
                fullWidth
                type='number'
                value={value}
                sx={{ mb: 4 }}
                label='Téléphone'
                onChange={onChange}
                placeholder='33123456789'
                error={Boolean(errors.phone)}
                {...(errors.phone && { helperText: errors.phone.message })}
              />
            )}
          />
          <CustomTextField
            select
            fullWidth
            value={role}
            sx={{ mb: 6 }}
            label='Sélectionner un rôle'
            onChange={e => setRole(e.target.value)}
          >
            <MenuItem value='DEMANDEUR'>Demandeur</MenuItem>
            <MenuItem value='VALIDATEUR'>Validateur</MenuItem>
            <MenuItem value='ADMIN'>Admin</MenuItem>
          </CustomTextField>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Button type='submit' variant='contained' sx={{ mr: 3 }} disabled={loading}>
              {loading ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
            <Button variant='tonal' color='secondary' onClick={handleClose} disabled={loading}>
              Annuler
            </Button>
          </Box>
        </form>
      </Box>
    </Drawer>
  )
}

export default EditUserDrawer
