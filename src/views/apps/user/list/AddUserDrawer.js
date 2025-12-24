// ** React Imports
import { useState } from 'react'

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
    .min(3, obj => showErrors('Nom complet', obj.value.length, obj.min))
    .required()
})

const defaultValues = {
  email: '',
  fullName: '',
  phone: ''
}

const SidebarAddUser = props => {
  // ** Props
  const { open, toggle, onUserAdded } = props

  // ** State
  const [role, setRole] = useState('ADMIN')
  const [loading, setLoading] = useState(false)

  const {
    reset,
    control,
    setValue,
    setError,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(schema)
  })

  const onSubmit = async data => {
    try {
      setLoading(true)

      const response = await axiosInstance.post('/api/user', {
        email: data.email,
        fullname: data.fullName,
        phone: data.phone,
        role: role
      })

      if (response.data && response.data.status === 201) {
        toggle()
        reset()
        setRole('DEMANDEUR')

        // Call the callback to refresh the user list
        if (onUserAdded) {
          onUserAdded()
        }
      } else if (response.data && response.data.status === 400) {
        setError('email', {
          message: response.data.message || 'Email already exists'
        })
      } else {
        console.error('Error creating user:', response.data)
      }
    } catch (error) {
      console.error('Error creating user:', error)
      if (error.response?.data?.status === 400) {
        setError('email', {
          message: error.response.data.message || 'Email already exists'
        })
      } else {
        setError('email', {
          message: 'An error occurred while creating the user'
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
        <Typography variant='h5'>Ajouter un utilisateur</Typography>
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
              {loading ? 'Création...' : 'Créer'}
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

export default SidebarAddUser
