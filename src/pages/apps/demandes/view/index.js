// ** React Imports
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Stepper from '@mui/material/Stepper'
import StepLabel from '@mui/material/StepLabel'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import { styled } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import MuiStep from '@mui/material/Step'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { Radio, Switch, Checkbox, FormGroup, RadioGroup, FormControlLabel } from '@mui/material'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Custom Components Imports
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hook Import
import { useSettings } from 'src/@core/hooks/useSettings'
import { useAuth } from 'src/auth'

// ** Util Import
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

// ** Styled Component
import StepperWrapper from 'src/@core/styles/mui/stepper'

// ** API Import
import axiosInstance from 'src/configs/axios.config'

// ** Get API base URL
const getApiBaseUrl = () => {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
}

const Step = styled(MuiStep)(({ theme }) => ({
  paddingLeft: theme.spacing(4),
  paddingRight: theme.spacing(4),
  '&:first-of-type': {
    paddingLeft: 0
  },
  '&:last-of-type': {
    paddingRight: 0
  },
  '& .MuiStepLabel-iconContainer': {
    display: 'none'
  },
  '& .step-subtitle': {
    color: `${theme.palette.text.disabled} !important`
  },
  '& + svg': {
    color: theme.palette.text.disabled
  },
  '&.Mui-completed .step-title': {
    color: theme.palette.text.disabled
  },
  '&.Mui-completed + svg': {
    color: theme.palette.primary.main
  },
  [theme.breakpoints.down('md')]: {
    padding: 0,
    ':not(:last-of-type)': {
      marginBottom: theme.spacing(6)
    }
  }
}))

const ViewDemande = () => {
  const router = useRouter()
  const { id } = router.query
  const { user } = useAuth()

  // ** States
  const [loading, setLoading] = useState(true)
  const [request, setRequest] = useState(null)
  const [steps, setSteps] = useState([])
  const [activeStep, setActiveStep] = useState(0)
  const [statusMenuAnchor, setStatusMenuAnchor] = useState(null)

  // ** Hooks & Var
  const { settings } = useSettings()
  const smallScreen = useMediaQuery(theme => theme.breakpoints.down('md'))
  const { direction } = settings
  const canChangeStatus = user?.role === 'ADMIN' || user?.role === 'VALIDATEUR'

  // ** Fetch request data
  useEffect(() => {
    if (!id) return

    const fetchRequest = async () => {
      try {
        setLoading(true)
        const response = await axiosInstance.get(`/api/request/${id}`)

        if (response.data && response.data.request) {
          const requestData = response.data.request
          setRequest(requestData)

          // Parse steps from JSON string
          if (requestData.steps) {
            try {
              const parsedSteps =
                typeof requestData.steps === 'string' ? JSON.parse(requestData.steps) : requestData.steps
              setSteps(parsedSteps || [])
            } catch (error) {
              console.error('Error parsing steps:', error)
              setSteps([])
            }
          } else {
            setSteps([])
          }
        } else {
          toast.error('Demande non trouvée')
          router.push('/apps/demandes/list')
        }
      } catch (error) {
        console.error('Error fetching request:', error)
        toast.error('Erreur lors du chargement de la demande')
        router.push('/apps/demandes/list')
      } finally {
        setLoading(false)
      }
    }

    fetchRequest()
  }, [id, router])

  // ** Get status color and label
  const getStatusColor = status => {
    switch (status) {
      case 'PENDING':
        return 'info'
      case 'APPROVED':
        return 'success'
      case 'REJECTED':
        return 'error'
      case 'COMPLETED':
        return 'success'
      default:
        return 'default'
    }
  }

  const getStatusLabel = status => {
    switch (status) {
      case 'PENDING':
        return 'En attente'
      case 'APPROVED':
        return 'Approuvé'
      case 'REJECTED':
        return 'Rejeté'
      case 'COMPLETED':
        return 'Terminé'
      default:
        return status
    }
  }

  // ** Handle status change
  const handleStatusClick = event => {
    setStatusMenuAnchor(event.currentTarget)
  }

  const handleStatusClose = () => {
    setStatusMenuAnchor(null)
  }

  const handleStatusChange = useCallback(
    async newStatus => {
      if (!request) return

      try {
        const response = await axiosInstance.patch('/api/request', {
          id: request._id,
          status: newStatus
        })

        if (response.data && response.data.status === 200) {
          toast.success('Statut modifié avec succès')

          // Refresh request data
          const refreshResponse = await axiosInstance.get(`/api/request/${id}`)
          if (refreshResponse.data && refreshResponse.data.request) {
            setRequest(refreshResponse.data.request)
          }
        } else {
          toast.error('Erreur lors de la modification du statut')
        }
      } catch (error) {
        console.error('Error updating status:', error)
        toast.error(error?.response?.data?.message || 'Erreur lors de la modification du statut')
      } finally {
        handleStatusClose()
      }
    },
    [request, id]
  )

  // ** Render form element in read-only mode
  const renderFormElement = (element, value) => {
    const commonProps = {
      fullWidth: true,
      disabled: true
    }

    switch (element.type) {
      case 'text':
      case 'email':
      case 'number':
        return (
          <CustomTextField {...commonProps} type={element.type} value={value || ''} placeholder={element.placeholder} />
        )

      case 'textArea':
        return (
          <CustomTextField
            {...commonProps}
            multiline
            rows={element.rows || 4}
            value={value || ''}
            placeholder={element.placeholder}
          />
        )

      case 'datePicker':
        return <CustomTextField {...commonProps} type='date' value={value || ''} />

      case 'timePicker':
        return <CustomTextField {...commonProps} type='time' value={value || ''} />

      case 'dateTimePicker':
        return <CustomTextField {...commonProps} type='datetime-local' value={value || ''} />

      case 'fileUpload':
      case 'imageUpload':
        if (!value) {
          return (
            <Typography variant='body2' sx={{ color: 'text.disabled' }}>
              Aucun fichier
            </Typography>
          )
        }

        const fileUrls = typeof value === 'string' ? value.split(',').map(url => url.trim()) : [value]
        const apiBaseUrl = getApiBaseUrl()

        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {fileUrls.map((fileUrl, index) => {
              const fullUrl = fileUrl.startsWith('http') ? fileUrl : `${apiBaseUrl}${fileUrl}`
              const fileName = fileUrl.split('/').pop() || `Fichier ${index + 1}`

              return (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'action.hover'
                  }}
                >
                  <Icon icon='tabler:file' style={{ fontSize: 24, color: 'text.secondary' }} />
                  <Typography variant='body2' sx={{ flex: 1 }}>
                    {fileName}
                  </Typography>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<Icon icon='tabler:download' />}
                    href={fullUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    component='a'
                  >
                    Télécharger
                  </Button>
                  {element.type === 'imageUpload' && (
                    <Button
                      variant='outlined'
                      size='small'
                      startIcon={<Icon icon='tabler:eye' />}
                      href={fullUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      component='a'
                    >
                      Voir
                    </Button>
                  )}
                </Box>
              )
            })}
          </Box>
        )

      case 'checkBox':
        if (element.multiple) {
          const selectedValues = Array.isArray(value) ? value : []

          return (
            <FormGroup sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
              {element.options?.map((option, index) => (
                <FormControlLabel
                  key={index}
                  control={<Checkbox checked={selectedValues.includes(option.value)} disabled />}
                  label={option.label}
                />
              ))}
            </FormGroup>
          )
        } else {
          return <FormControlLabel control={<Checkbox checked={!!value} disabled />} label={element.label} />
        }

      case 'radioButton':
        return (
          <RadioGroup value={value || ''}>
            {element.options?.map((option, index) => (
              <FormControlLabel
                key={index}
                value={option.value}
                control={<Radio checked={value === option.value} disabled />}
                label={option.label}
              />
            ))}
          </RadioGroup>
        )

      case 'switchButton':
        return <FormControlLabel control={<Switch checked={!!value} disabled />} label={element.label} />

      case 'select':
        return (
          <CustomTextField {...commonProps} select value={value || ''}>
            {element.options?.map((option, index) => (
              <option key={index} value={option.value}>
                {option.label}
              </option>
            ))}
          </CustomTextField>
        )

      default:
        return <CustomTextField {...commonProps} value={value || ''} placeholder={element.placeholder} />
    }
  }

  // ** Render step content
  const renderStepContent = stepIndex => {
    if (stepIndex >= steps.length) return null

    const step = steps[stepIndex]
    if (!step || !step.elements) return null

    return (
      <Box sx={{ pt: 6 }}>
        <Typography variant='h6' sx={{ mb: 4 }}>
          {step.name || `Étape ${stepIndex + 1}`}
        </Typography>
        <Grid container spacing={4}>
          {step.elements.map((element, index) => (
            <Grid item xs={12} key={element.id || index}>
              <Box sx={{ width: '100%' }}>
                <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
                  {element.label}
                  {element.required && <span style={{ color: 'red', marginLeft: 4 }}>*</span>}
                </Typography>
                {renderFormElement(element, element.value)}
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    )
  }

  if (loading) {
    return (
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    )
  }

  if (!request) {
    return null
  }

  // ** Transform steps for stepper display
  const stepperSteps = steps.map((step, index) => ({
    title: step.name || `Étape ${index + 1}`,
    subtitle: `${step.elements?.length || 0} champ${(step.elements?.length || 0) > 1 ? 's' : ''}`,
    icon: 'tabler:file-text'
  }))

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            {/* Header with metadata */}
            <Box sx={{ mb: 6 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                <Box>
                  <Typography variant='h5' sx={{ mb: 2 }}>
                    {request.title || 'Détails de la demande'}
                  </Typography>
                  <Typography variant='body2' sx={{ color: 'text.secondary', mb: 1 }}>
                    Référence: {request.reference}
                  </Typography>
                </Box>
                <Box
                  onClick={canChangeStatus ? handleStatusClick : undefined}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    bgcolor: theme => `${theme.palette[getStatusColor(request.status)]?.main}20`,
                    color: theme => theme.palette[getStatusColor(request.status)]?.main,
                    cursor: canChangeStatus ? 'pointer' : 'default',
                    '&:hover': canChangeStatus
                      ? {
                          bgcolor: theme => `${theme.palette[getStatusColor(request.status)]?.main}30`
                        }
                      : {}
                  }}
                >
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {getStatusLabel(request.status)}
                  </Typography>
                  {canChangeStatus && <Icon icon='tabler:chevron-down' style={{ marginLeft: 8, fontSize: 16 }} />}
                </Box>
              </Box>

              <Divider sx={{ my: 4 }} />

              {/* Metadata Grid */}
              <Box display='flex' flexDirection='column' gap={4}>
                <Grid item xs={12} md={3}>
                  <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block', mb: 1 }}>
                    Créé par
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {request.createdBy?.fullname || request.createdBy?.email || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block', mb: 1 }}>
                    Formulaire utilisé
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {request.requestTypeId?.name || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block', mb: 1 }}>
                    Date de création
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {request.created_at
                      ? new Date(request.created_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block', mb: 1 }}>
                    Dernière modification
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {request.updated_at
                      ? new Date(request.updated_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'N/A'}
                  </Typography>
                </Grid>
              </Box>
            </Box>

            <Divider sx={{ m: '0 !important' }} />
          </CardContent>

          {/* Stepper */}
          {steps.length > 0 && (
            <>
              <CardContent>
                <StepperWrapper>
                  <Stepper
                    activeStep={activeStep}
                    connector={
                      !smallScreen ? (
                        <Icon icon={direction === 'ltr' ? 'tabler:chevron-right' : 'tabler:chevron-left'} />
                      ) : null
                    }
                  >
                    {stepperSteps.map((step, index) => {
                      const RenderAvatar = activeStep >= index ? CustomAvatar : Avatar

                      return (
                        <Step key={index}>
                          <StepLabel>
                            <div className='step-label'>
                              <RenderAvatar
                                variant='rounded'
                                {...(activeStep >= index && { skin: 'light' })}
                                {...(activeStep === index && { skin: 'filled' })}
                                {...(activeStep >= index && { color: 'primary' })}
                                sx={{
                                  ...(activeStep === index && { boxShadow: theme => theme.shadows[3] }),
                                  ...(activeStep > index && {
                                    color: theme => hexToRGBA(theme.palette.primary.main, 0.4)
                                  })
                                }}
                              >
                                <Icon icon={step.icon} />
                              </RenderAvatar>
                              <div>
                                <Typography className='step-title'>{step.title}</Typography>
                                <Typography className='step-subtitle'>{step.subtitle}</Typography>
                              </div>
                            </div>
                          </StepLabel>
                        </Step>
                      )
                    })}
                  </Stepper>
                </StepperWrapper>
              </CardContent>
              <Divider sx={{ m: '0 !important' }} />
              <CardContent>{renderStepContent(activeStep)}</CardContent>
              <Divider sx={{ m: '0 !important' }} />
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Button color='secondary' variant='outlined' onClick={() => router.push('/apps/demandes/list')}>
                    Retour
                  </Button>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      color='secondary'
                      variant='outlined'
                      onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
                      disabled={activeStep === 0}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant='contained'
                      onClick={() => setActiveStep(prev => Math.min(steps.length - 1, prev + 1))}
                      disabled={activeStep === steps.length - 1}
                    >
                      Suivant
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </>
          )}

          {steps.length === 0 && (
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant='h6' sx={{ color: 'text.secondary', mb: 2 }}>
                  Aucune étape disponible
                </Typography>
                <Button color='secondary' variant='outlined' onClick={() => router.push('/apps/demandes/list')}>
                  Retour
                </Button>
              </Box>
            </CardContent>
          )}
        </Card>
      </Grid>

      {/* Status Change Menu */}
      <Menu
        anchorEl={statusMenuAnchor}
        open={Boolean(statusMenuAnchor)}
        onClose={handleStatusClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
      >
        <MenuItem onClick={() => handleStatusChange('PENDING')}>
          <Icon icon='tabler:clock' style={{ marginRight: 8 }} />
          En attente
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('APPROVED')}>
          <Icon icon='tabler:check' style={{ marginRight: 8 }} />
          Approuvé
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('REJECTED')}>
          <Icon icon='tabler:x' style={{ marginRight: 8 }} />
          Rejeté
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('COMPLETED')}>
          <Icon icon='tabler:file-text' style={{ marginRight: 8 }} />
          Terminé
        </MenuItem>
      </Menu>
    </Grid>
  )
}

export default ViewDemande
