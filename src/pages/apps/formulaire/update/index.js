// ** React Imports
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

// ** API Import
import axiosInstance from 'src/configs/axios.config'

// ** Form Builder Imports
import { FormBuilderProvider } from 'src/@core/components/form-builder/context/form-builder-provider'
import { FormBuilderView } from 'src/@core/components/form-builder/view/form-builder-view'

const FormulaireUpdate = () => {
  const router = useRouter()
  const { id } = router.query
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState(null)

  useEffect(() => {
    const fetchFormData = async () => {
      if (!id) return

      try {
        setLoading(true)
        const response = await axiosInstance.get(`/api/request-type/${id}`)

        if (response.data && response.data.requestType) {
          const requestType = response.data.requestType

          // Parse steps if it's a string
          let steps = []
          if (requestType.steps) {
            try {
              steps = typeof requestType.steps === 'string' ? JSON.parse(requestType.steps) : requestType.steps
            } catch (e) {
              console.error('Error parsing steps:', e)
              steps = []
            }
          }

          setFormData({
            formId: requestType._id,
            name: requestType.name || 'formulaire',
            steps: steps,
            formStatus: 'DRAFT'
          })
        }
      } catch (error) {
        console.error('Error fetching form data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFormData()
  }, [id])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!formData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Typography>Formulaire non trouvé</Typography>
      </Box>
    )
  }

  return (
    <FormBuilderProvider selectedForm={formData}>
      <FormBuilderView />
    </FormBuilderProvider>
  )
}

export default FormulaireUpdate
