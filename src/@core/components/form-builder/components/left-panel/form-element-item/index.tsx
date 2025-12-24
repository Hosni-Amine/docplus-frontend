import type { FormInput } from '../../../form-categories'
import { useDraggable } from '@dnd-kit/core'

import ListItemText from '@mui/material/ListItemText'
import ListItemButton from '@mui/material/ListItemButton'
import { IconButton } from '@mui/material'
import { Icon } from '@iconify/react'

// ----------------------------------------------------------------------

type FormElementItemProps = {
  input: FormInput
}

export function FormElementItem({ input }: FormElementItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: input.id,
    data: {
      type: 'form-element',
      element: input
    }
  })

  return (
    <ListItemButton
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      sx={{
        cursor: 'grab',
        backgroundColor: 'background.paper',
        border: '0.5px solid rgba(124, 124, 124, 0.41)',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.12)',
        borderRadius: '10px',
        my: 1,
        gap: 1,
        opacity: isDragging ? 0 : 1,
        '&:hover': {
          backgroundColor: 'action.hover'
        }
      }}
    >
      <IconButton
        size='small'
        sx={{
          cursor: isDragging ? 'grabbing' : 'grab',
          color: 'text.primary',
          '&:hover': { color: 'text.primary' }
        }}
        onClick={e => e.stopPropagation()}
        {...attributes}
        {...listeners}
      >
        <Icon icon='tabler:dots' width={20} />
      </IconButton>
      <ListItemText primary={input.label} />
    </ListItemButton>
  )
}
