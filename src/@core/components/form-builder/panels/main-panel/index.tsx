import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'

import { DropZone } from '../../components/index'
import { useFormBuilderContext } from '../../context/hooks/use-form-builder-context'

export function MainPanel() {
  const { activeStep, handleEditActiveStepName } = useFormBuilderContext()

  return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, height: '100%' }}>
        {activeStep ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              value={activeStep?.name || ''}
              onChange={e => {
                handleEditActiveStepName(e.target.value)
              }}
            />
            <DropZone />
          </Box>
        ) : (
          <Box
            sx={{
              backgroundColor: 'background.paper',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.12)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              p: 1,
              border: '1px solid rgba(124, 124, 124, 0.41)',
              borderRadius: '10px'
            }}
          >
            <p>Aucune étape sélectionnée</p>
          </Box>
        )}
      </Box>
    </div>
  )
}
