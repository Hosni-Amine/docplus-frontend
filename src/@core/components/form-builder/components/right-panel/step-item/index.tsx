import type { ListItemButtonProps } from '@mui/material/ListItemButton'

import { CSS } from '@dnd-kit/utilities'
import { useSortable } from '@dnd-kit/sortable'

import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import ListItemText from '@mui/material/ListItemText'
import ListItemButton from '@mui/material/ListItemButton'
import { Icon } from '@iconify/react'

type StepItemProps = ListItemButtonProps & {
  step: any
  selected?: boolean
  onClick: (stepId: string) => void
  onDelete: (step: any) => void
}

export function StepItem({ step, selected = false, onClick, onDelete }: StepItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id
  })

  return (
    <Box
      component='li'
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition
      }}
      sx={{
        display: 'flex',
        '&:hover .actionButtons': {
          opacity: 1,
          visibility: 'visible'
        }
      }}
    >
      <ListItemButton
        disableGutters
        sx={[
          {
            p: 0.8,
            gap: 1,
            borderRadius: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'background.paper',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
            ...(selected
              ? { bgcolor: 'action.selected', border: '2px solid', borderColor: 'primary.main' }
              : { border: '1px solid rgba(124, 124, 124, 0.41)' }),
            ...(isDragging && {
              zIndex: 9,
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
              border: '2px dashed',
              borderColor: 'primary.main'
            })
          }
        ]}
        onClick={() => onClick(step.id)}
      >
        <Tooltip title='Glisser pour réorganiser'>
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
        </Tooltip>

        <ListItemText
          primary={step.name}
          sx={{
            overflow: 'hidden',
            flex: 1,
            minWidth: 0,
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical'
          }}
        />
        <Box
          className='actionButtons'
          sx={{
            display: 'flex',
            opacity: 0,
            visibility: 'hidden',
            transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out'
          }}
        >
          <Tooltip title="Supprimer l'étape">
            <IconButton color='error' sx={{ opacity: 0.7 }} onClick={() => onDelete(step)}>
              <Icon icon='tabler:trash' width={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </ListItemButton>
    </Box>
  )
}
