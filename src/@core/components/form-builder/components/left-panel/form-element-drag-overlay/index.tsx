import type { FormInput } from '../../../form-categories'

import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import ListItemText from '@mui/material/ListItemText'

// ----------------------------------------------------------------------

type FormElementDragOverlayProps = {
  element: FormInput
}

export function FormElementDragOverlay({ element }: FormElementDragOverlayProps) {
  return (
    <Box
      sx={{
        opacity: 0.8,
        transform: 'rotate(5deg)'
      }}
    >
      <Paper
        sx={{
          cursor: 'grabbing',
          border: '2px dashed',
          borderColor: 'primary.main',
          borderRadius: '10px',
          minWidth: 200,
          backgroundColor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1
        }}
      >
        <ListItemText
          primary={element.label}
          sx={{
            '& .MuiListItemText-primary': {
              fontWeight: 600,
              color: 'text.primary'
            }
          }}
        />
      </Paper>
    </Box>
  )
}
