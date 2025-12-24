import type { FormInput } from '../../../form-categories'

import { CSS } from '@dnd-kit/utilities'
import { useSortable } from '@dnd-kit/sortable'

import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

import { FormElementRenderer } from '../form-element-renderer'
import { Icon } from '@iconify/react'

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

type FormElementItemProps = {
  element: FormInput
  elementIndex: number
  isSelected?: boolean
  onOpenDrawer: (elementId: string) => void
  onDelete: (elementIndex: number) => void
}

export function FormElementItem({
  element,
  elementIndex,
  isSelected = false,
  onOpenDrawer,
  onDelete
}: FormElementItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: element.id
  })

  const handleEdit = () => {
    onOpenDrawer(element.id)
  }

  return (
    <Box
      component='li'
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform)
      }}
      sx={{
        display: 'flex',
        opacity: isDragging ? 0 : 1,
        borderRadius: 1,
        flexDirection: 'column',
        alignItems: 'stretch',
        backgroundColor: 'background.paper',
        border: isSelected ? 'dashed' : 'solid',
        borderColor: isSelected ? 'primary.main' : 'rgba(124, 124, 124, 0.27)',
        transform: isSelected ? 'scale(1.05)' : 'scale(1)',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
        position: 'relative',
        transition:
          'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), border 0.2s ease-in-out, box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
          border: 'dashed',
          borderColor: 'primary.main',
          '& .actionBar': {
            opacity: 0.8,
            visibility: 'visible'
          }
        }
      }}
    >
      <Box
        className='actionBar'
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'primary.main',
          color: 'primary.contrastText',
          opacity: isSelected ? 0.8 : 0,
          transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
          px: 2,
          py: 1,
          position: 'absolute',
          top: 4,
          right: 4,
          borderRadius: 1
        }}
      >
        <Typography variant='body2' sx={{ fontWeight: 500, flex: 1, mr: 1 }}>
          {getElementTypeLabel(element.type)}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Modifier l'élément">
            <IconButton
              size='small'
              sx={{
                color: 'primary.contrastText',
                p: 0.5,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
              onClick={e => {
                e.stopPropagation()
                handleEdit()
              }}
            >
              <Icon icon='tabler:edit' />
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer l'élément">
            <IconButton
              size='small'
              sx={{
                color: 'primary.contrastText',
                p: 0.5,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
              onClick={e => {
                e.stopPropagation()
                onDelete(elementIndex)
              }}
            >
              <Icon icon='tabler:trash' />
            </IconButton>
          </Tooltip>
          <Tooltip title='Glisser pour réorganiser'>
            <IconButton
              size='small'
              sx={{
                color: 'primary.contrastText',
                cursor: 'grab',
                p: 0.5,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                },
                '&:active': {
                  cursor: 'grabbing'
                }
              }}
              onClick={e => e.stopPropagation()}
              {...attributes}
              {...listeners}
            >
              <Icon icon='tabler:dots' />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          p: 2,
          width: '100%'
        }}
      >
        <FormElementRenderer element={element} />
      </Box>
    </Box>
  )
}
