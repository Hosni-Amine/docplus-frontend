import { useState } from 'react'

import { Box, Button, Divider, Input } from '@mui/material'

import { FormBuilderLayout } from '../../components'
import { MainPanel, LeftPanel, RightPanel } from '../../panels'
import { useFormBuilderContext } from '../../context/hooks/use-form-builder-context'
import router from 'next/router'
import axiosInstance from 'src/configs/axios.config'
import toast from 'react-hot-toast'
import TextField from '@mui/material/TextField'

export function FormBuilderView() {
  const {
    formId,
    formBuilderTitle,
    setFormBuilderTitle,
    steps,
    isFormModified,
    handleMainPanelElementDrop,
    resetForm
  } = useFormBuilderContext()

  const [isSaving, setIsSaving] = useState(false)

  const handleBack = () => {
    router.push('/apps/formulaire/list')
  }

  const handleCancel = () => {
    resetForm()
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)

      const response = await axiosInstance.patch('/api/request-type', {
        id: formId,
        name: formBuilderTitle,
        steps: JSON.stringify(steps)
      })

      if (response.data && response.data.requestType) {
        toast.success('Formulaire mis à jour avec succès')
        router.push('/apps/formulaire/list')
      } else {
        toast.error('Erreur lors de la mise à jour')
      }
    } catch (error: any) {
      console.error('Error updating form:', error)
      toast.error(error?.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Box sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 5 }}>
          <Button onClick={handleBack} variant='contained' color='inherit'>
            Retour
          </Button>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center'
            }}
          >
            <Divider orientation='vertical' flexItem />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant='contained' color='error' disabled={!isFormModified || isSaving} onClick={handleCancel}>
                Annuler les modifications
              </Button>
              <Button variant='contained' color='primary' disabled={!isFormModified || isSaving} onClick={handleSave}>
                {isSaving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </Box>
          </Box>
        </Box>
        <TextField
          fullWidth
          sx={{
            backgroundColor: 'background.paper'
          }}
          label='Titre du formulaire'
          value={formBuilderTitle}
          onChange={e => {
            setFormBuilderTitle(e.target.value)
          }}
        />
        <FormBuilderLayout
          sx={{
            borderRadius: 2,
            flex: '1 1 auto',
            bgcolor: 'background.neutral'
          }}
          onElementDrop={handleMainPanelElementDrop}
          slots={{
            leftPanel: <LeftPanel />,
            mainPanel: <MainPanel />,
            rightPanel: <RightPanel />
          }}
        />
      </Box>
    </>
  )
}
