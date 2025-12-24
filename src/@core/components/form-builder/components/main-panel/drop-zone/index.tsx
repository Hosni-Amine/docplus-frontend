import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { useState } from 'react'
import { restrictToWindowEdges, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import {
  useSensor,
  useSensors,
  DndContext,
  DragOverlay,
  useDroppable,
  PointerSensor,
  closestCenter,
  KeyboardSensor
} from '@dnd-kit/core'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { useFormBuilderContext } from '../../../context/hooks/use-form-builder-context'

import { FormElementItem } from '../form-element-item'
import { FormElementDrawer } from '../form-element-drawer'
import { FormElementItemOverlay } from '../form-element-item/index.overlay'

export function DropZone() {
  const {
    activeStep,
    selectedElement,
    handleDeleteActiveStepElement,
    handleReorderActiveStepElements,
    setSelectedElementId
  } = useFormBuilderContext()

  const [draggedElement, setDraggedElement] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  const { isOver, setNodeRef } = useDroppable({
    id: activeStep?.id || 'main-panel',
    data: {
      type: 'step',
      step: activeStep
    }
  })

  const stepElements = activeStep?.elements || []

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const element = stepElements.find(el => el.id === active.id)
    if (element) {
      setDraggedElement(element)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    setDraggedElement(null)

    if (!over) return
    if (active.id !== over.id) {
      const oldIndex = stepElements.findIndex(element => element.id === active.id)
      const newIndex = stepElements.findIndex(element => element.id === over.id)

      const newElements = arrayMove(stepElements, oldIndex, newIndex)
      handleReorderActiveStepElements(newElements as any)
    }
  }

  const handleDeleteClick = (elementIndex: number) => {
    if (!activeStep) return
    const element = stepElements[elementIndex]
    handleDeleteActiveStepElement(elementIndex)
  }

  return (
    <>
      <Box
        ref={setNodeRef}
        sx={{
          border: isOver ? '2px dashed' : '1px dashed',
          borderColor: isOver ? 'primary.main' : 'rgba(124, 124, 124, 0.41)',
          borderRadius: 1,
          minHeight: 120,
          p: 2,
          backgroundColor: isOver ? 'action.hover' : 'transparent',
          transition: 'all 0.2s ease-in-out',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {stepElements.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
          >
            <SortableContext items={stepElements.map(element => element.id)} strategy={verticalListSortingStrategy}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
                {stepElements.map((element, index) => (
                  <FormElementItem
                    key={`${element.id}-${index}`}
                    element={element}
                    elementIndex={index}
                    onDelete={handleDeleteClick}
                    isSelected={selectedElement?.id === element.id}
                    onOpenDrawer={setSelectedElementId}
                  />
                ))}
              </Box>
            </SortableContext>
            <DragOverlay>{draggedElement ? <FormElementItemOverlay element={draggedElement} /> : null}</DragOverlay>
          </DndContext>
        ) : (
          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
            {isOver
              ? 'Déposez les éléments de formulaire ici'
              : 'Glissez les éléments de formulaire depuis le panneau de gauche'}
          </Typography>
        )}
      </Box>

      <FormElementDrawer />
    </>
  )
}
