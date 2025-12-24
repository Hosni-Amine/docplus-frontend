// ** React Imports
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Stepper from '@mui/material/Stepper'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import StepLabel from '@mui/material/StepLabel'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import { styled } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import MuiStep from '@mui/material/Step'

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

// ** Form Element Renderer
import { FormElementRenderer } from 'src/@core/components/form-builder/components/main-panel/form-element-renderer'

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

const CreateDemande = () => {
  const router = useRouter()
  const { user } = useAuth()

  // ** States
  const [activeStep, setActiveStep] = useState(0)
  const [requestTypes, setRequestTypes] = useState([])
  const [selectedRequestType, setSelectedRequestType] = useState(null)
  const [formSteps, setFormSteps] = useState([])
  const [formData, setFormData] = useState({})
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingRequestTypes, setLoadingRequestTypes] = useState(true)
  const hasFetchedRequestTypes = useRef(false)

  // ** Hooks & Var
  const { settings } = useSettings()
  const smallScreen = useMediaQuery(theme => theme.breakpoints.down('md'))
  const { direction } = settings

  // ** Fetch request types
  useEffect(() => {
    if (hasFetchedRequestTypes.current) return

    const fetchRequestTypes = async () => {
      try {
        hasFetchedRequestTypes.current = true
        setLoadingRequestTypes(true)
        const response = await axiosInstance.get('/api/request-type/all')
        if (response.data && response.data.requestTypes) {
          setRequestTypes(response.data.requestTypes)
        }
      } catch (error) {
        console.error('Error fetching request types:', error)
        toast.error('Erreur lors du chargement des formulaires')
        hasFetchedRequestTypes.current = false
      } finally {
        setLoadingRequestTypes(false)
      }
    }

    fetchRequestTypes()
  }, [])

  // ** Handle request type selection
  const handleRequestTypeChange = event => {
    const requestTypeId = event.target.value
    const requestType = requestTypes.find(rt => rt._id === requestTypeId)

    if (requestType) {
      setSelectedRequestType(requestType)
      try {
        const steps = JSON.parse(requestType.steps || '[]')
        setFormSteps(steps)
        const initialData = {}
        steps.forEach(step => {
          step.elements?.forEach(element => {
            initialData[element.id] = ''
          })
        })
        setFormData(initialData)
      } catch (error) {
        console.error('Error parsing steps:', error)
        toast.error('Erreur lors du chargement des étapes du formulaire')
        setFormSteps([])
      }
    }
  }

  // ** Handle form data change
  const handleFormDataChange = (elementId, value) => {
    setFormData(prev => ({
      ...prev,
      [elementId]: value
    }))
  }

  // ** Handle Stepper
  const handleBack = () => {
    setActiveStep(prevActiveStep => prevActiveStep - 1)
  }

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate request type selection
      if (!selectedRequestType) {
        toast.error('Veuillez sélectionner un formulaire')

        return
      }
      if (!title.trim()) {
        toast.error('Veuillez saisir un titre')

        return
      }
    } else {
      // Validate current step
      const currentStep = formSteps[activeStep - 1]
      if (currentStep) {
        const requiredElements = currentStep.elements?.filter(el => el.required) || []
        for (const element of requiredElements) {
          const value = formData[element.id]

          // All values are strings, just check if empty
          // For files, check if it's an array with files or a FileList
          let isEmpty = false
          if (element.type === 'fileUpload' || element.type === 'imageUpload') {
            // For files, check if array is empty or FileList is empty
            if (Array.isArray(value)) {
              isEmpty = value.length === 0
            } else if (value instanceof FileList) {
              isEmpty = value.length === 0
            } else {
              isEmpty = !value
            }
          } else {
            isEmpty = !value || (typeof value === 'string' && value.trim() === '')
          }

          if (isEmpty) {
            toast.error(`Le champ "${element.label}" est obligatoire`)

            return
          }
        }
      }
    }
    setActiveStep(prevActiveStep => prevActiveStep + 1)
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)

      for (const step of formSteps) {
        const requiredElements = step.elements?.filter(el => el.required) || []
        for (const element of requiredElements) {
          const value = formData[element.id]

          let isEmpty = false
          if (element.type === 'fileUpload' || element.type === 'imageUpload') {
            if (Array.isArray(value)) {
              isEmpty = value.length === 0
            } else if (value instanceof FileList) {
              isEmpty = value.length === 0
            } else {
              isEmpty = !value
            }
          } else {
            isEmpty = !value || (typeof value === 'string' && value.trim() === '')
          }

          if (isEmpty) {
            toast.error(`Le champ "${element.label}" est obligatoire`)
            setLoading(false)

            return
          }
        }
      }

      for (const step of formSteps) {
        for (const element of step.elements || []) {
          if ((element.type === 'fileUpload' || element.type === 'imageUpload') && formData[element.id]) {
            const files = formData[element.id]
            const filesArray = Array.isArray(files) ? files : [files]

            try {
              const uploadPromises = filesArray.map(async file => {
                const uploadFormData = new FormData()
                uploadFormData.append('file', file)

                const response = await axiosInstance.post('/api/upload/file', uploadFormData, {
                  headers: {
                    'Content-Type': 'multipart/form-data'
                  }
                })

                if (response.data && response.data.url) {
                  return response.data.url
                }
                throw new Error('Upload failed')
              })

              const urls = await Promise.all(uploadPromises)

              formData[element.id] = urls.join(',')
            } catch (error) {
              console.error('Error uploading file:', error)
              toast.error(`Erreur lors de l'upload du fichier pour "${element.label}"`)
              setLoading(false)

              return
            }
          }
        }
      }

      // Build steps structure with values (all are strings now)
      const stepsWithValues = formSteps.map(step => ({
        id: step.id,
        name: step.name,
        elements:
          step.elements?.map(element => ({
            ...element,
            value: formData[element.id] || ''
          })) || []
      }))

      const requestPayload = {
        title: title,
        requestTypeId: selectedRequestType._id,
        status: 'PENDING',
        steps: JSON.stringify(stepsWithValues)
      }

      const response = await axiosInstance.post('/api/request', requestPayload)

      if (response.data && response.data.request) {
        toast.success('Demande créée avec succès')
        router.push('/apps/demandes/list')
      } else {
        toast.error('Erreur lors de la création de la demande')
      }
    } catch (error) {
      console.error('Error creating request:', error)
      toast.error(error?.response?.data?.message || 'Erreur lors de la création de la demande')
    } finally {
      setLoading(false)
    }
  }

  // ** Build steps for stepper
  const buildStepperSteps = () => {
    const steps = [
      {
        icon: 'tabler:file-text',
        title: 'Sélection du formulaire',
        subtitle: 'Choisissez un formulaire'
      }
    ]

    if (formSteps.length > 0) {
      formSteps.forEach((step, index) => {
        steps.push({
          icon: 'tabler:file-check',
          title: step.name || `Étape ${index + 1}`,
          subtitle: 'Remplissez les informations'
        })
      })
    }

    return steps
  }

  const steps = buildStepperSteps()

  // ** Render Content
  const renderContent = () => {
    if (activeStep === 0) {
      return (
        <Box sx={{ pt: 6 }}>
          <Grid container spacing={6}>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                label='Titre de la demande'
                placeholder='Entrez le titre de votre demande'
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                select
                label='Sélectionner un formulaire'
                value={selectedRequestType?._id || ''}
                onChange={handleRequestTypeChange}
                disabled={loadingRequestTypes}
              >
                {requestTypes.map(requestType => (
                  <MenuItem key={requestType._id} value={requestType._id}>
                    {requestType.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            {selectedRequestType && (
              <Grid item xs={12}>
                <Box sx={{ p: 3, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
                    Description:
                  </Typography>
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    {selectedRequestType.description || 'Aucune description'}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Box>
      )
    } else {
      const currentStepIndex = activeStep - 1
      const currentStep = formSteps[currentStepIndex]

      if (!currentStep) {
        return (
          <Box sx={{ pt: 6, textAlign: 'center' }}>
            <Typography variant='h6' sx={{ color: 'text.secondary' }}>
              Aucune étape disponible
            </Typography>
          </Box>
        )
      }

      return (
        <Box sx={{ pt: 6 }}>
          <Typography variant='h6' sx={{ mb: 4 }}>
            {currentStep.name || `Étape ${activeStep}`}
          </Typography>
          <Grid container spacing={4}>
            {currentStep.elements?.map((element, index) => (
              <Grid item xs={12} key={element.id || index}>
                <FormElementRendererWithData
                  element={element}
                  value={formData[element.id]}
                  onChange={value => handleFormDataChange(element.id, value)}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )
    }
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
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
                {steps.map((step, index) => {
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
          <CardContent>{renderContent()}</CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                color='secondary'
                variant='outlined'
                onClick={() => router.push('/apps/demandes/list')}
                disabled={loading}
              >
                Annuler
              </Button>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  color='secondary'
                  variant='outlined'
                  onClick={handleBack}
                  disabled={activeStep === 0 || loading}
                >
                  Précédent
                </Button>
                {activeStep === steps.length - 1 ? (
                  <Button variant='contained' onClick={handleSubmit} disabled={loading || formSteps.length === 0}>
                    {loading ? 'Création...' : 'Créer la demande'}
                  </Button>
                ) : (
                  <Button variant='contained' onClick={handleNext} disabled={loading || formSteps.length === 0}>
                    Suivant
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

// ** Component to render form element with data binding
const FormElementRendererWithData = ({ element, value, onChange }) => {
  const handleChange = event => {
    const newValue = event.target.value
    onChange(newValue)
  }

  const handleFileChange = files => {
    // Convert FileList to Array
    const filesArray = files ? Array.from(files) : []
    onChange(filesArray.length > 0 ? filesArray : null)
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
        {element.label}
        {element.required && <span style={{ color: 'red', marginLeft: 4 }}>*</span>}
      </Typography>

      {/* Basic Inputs */}
      {element.type === 'text' && (
        <CustomTextField fullWidth value={value || ''} onChange={handleChange} placeholder={element.placeholder} />
      )}

      {element.type === 'email' && (
        <CustomTextField
          fullWidth
          type='email'
          value={value || ''}
          onChange={handleChange}
          placeholder={element.placeholder}
        />
      )}

      {element.type === 'number' && (
        <CustomTextField
          fullWidth
          type='number'
          value={value || ''}
          onChange={handleChange}
          placeholder={element.placeholder}
        />
      )}

      {element.type === 'textArea' && (
        <CustomTextField
          fullWidth
          multiline
          rows={element.rows || 4}
          value={value || ''}
          onChange={handleChange}
          placeholder={element.placeholder}
        />
      )}

      {/* Date Time Inputs */}
      {element.type === 'datePicker' && (
        <CustomTextField fullWidth type='date' value={value || ''} onChange={handleChange} />
      )}

      {element.type === 'timePicker' && (
        <CustomTextField fullWidth type='time' value={value || ''} onChange={handleChange} />
      )}

      {element.type === 'dateTimePicker' && (
        <CustomTextField fullWidth type='datetime-local' value={value || ''} onChange={handleChange} />
      )}

      {/* File Upload Inputs */}
      {(element.type === 'fileUpload' || element.type === 'imageUpload') && (
        <Box>
          <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
            {element.type === 'imageUpload' ? 'Télécharger une image' : 'Télécharger un fichier'}
          </Typography>
          <input
            type='file'
            accept={element.type === 'imageUpload' ? 'image/*' : '*'}
            onChange={e => handleFileChange(e.target.files)}
            style={{ width: '100%' }}
          />
          {value && (
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
              {Array.isArray(value) ? `${value.length} fichier(s) sélectionné(s)` : 'Fichier sélectionné'}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}

export default CreateDemande

CreateDemande.acl = {
  action: 'create',
  subject: 'request'
}
