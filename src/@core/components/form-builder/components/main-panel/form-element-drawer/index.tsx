import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Switch from '@mui/material/Switch'
import Divider from '@mui/material/Divider'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

import { useFormBuilderContext } from '../../../context/hooks/use-form-builder-context'

// ----------------------------------------------------------------------

const getElementTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    text: 'Texte',
    textArea: 'Zone de texte',
    email: 'Email',
    number: 'Nombre',
    checkBox: 'Case à cocher',
    radioButton: 'Bouton radio',
    switchButton: 'Interrupteur',
    datePicker: 'Sélecteur de date',
    timePicker: "Sélecteur d'heure",
    dateTimePicker: 'Sélecteur de date et heure',
    fileUpload: 'Téléchargement de fichier',
    imageUpload: "Téléchargement d'image"
  }

  return typeMap[type] || type
}

export function FormElementDrawer() {
  const { selectedElement, handleUpdateActiveStepElement, setSelectedElementId } = useFormBuilderContext()

  const open = selectedElement !== null
  const element = selectedElement

  const handleLabelChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!element) return
    handleUpdateActiveStepElement(element.id, {
      ...element,
      label: event.target.value
    })
  }

  const handlePlaceholderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!element) return
    handleUpdateActiveStepElement(element.id, {
      ...element,
      placeholder: event.target.value
    })
  }

  const handleRequiredChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!element) return
    handleUpdateActiveStepElement(element.id, {
      ...element,
      required: event.target.checked
    })
  }

  return (
    <Drawer anchor='right' open={open} onClose={() => setSelectedElementId(null)}>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '400px', gap: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2.5,
            borderBottom: theme => `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant='h6'>Paramètres de l'élément</Typography>
        </Box>

        <Box
          sx={{
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 7
          }}
        >
          <Box>
            <Typography variant='subtitle2' sx={{ mb: 1, color: 'text.secondary' }}>
              Type d'élément
            </Typography>
            <Typography variant='body1' sx={{ fontWeight: 500 }}>
              {element?.type ? getElementTypeLabel(element.type) : ''}
            </Typography>
          </Box>

          <Divider />

          <TextField
            fullWidth
            label='Libellé'
            value={element?.label || ''}
            onChange={handleLabelChange}
            placeholder='Entrez le libellé'
          />

          <TextField
            fullWidth
            label="Texte d'aide"
            value={element?.placeholder || ''}
            onChange={handlePlaceholderChange}
            placeholder="Entrez le texte d'aide"
          />

          <FormControlLabel
            control={<Switch checked={element?.required || false} onChange={handleRequiredChange} />}
            label='Champ obligatoire'
          />
        </Box>

        <Box
          sx={{
            p: 2.5,
            borderTop: theme => `1px solid ${theme.palette.divider}`,
            display: 'flex',
            justifyContent: 'center',
            gap: 2
          }}
        ></Box>
      </Box>
    </Drawer>
  )
}
