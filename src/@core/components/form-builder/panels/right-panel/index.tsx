import type { DragEndEvent } from '@dnd-kit/core'

import { restrictToWindowEdges, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { useSensor, useSensors, DndContext, PointerSensor, closestCenter, KeyboardSensor } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { StepItem } from '../../components'
import { useFormBuilderContext } from '../../context/hooks/use-form-builder-context'

export function RightPanel() {
  const { steps, activeStep, setActiveStepId, handleDeleteStep, handleCreateStep, handleReorderSteps } =
    useFormBuilderContext()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return
    if (active.id !== over.id) {
      const oldIndex = steps.findIndex(step => step.id === active.id)
      const newIndex = steps.findIndex(step => step.id === over.id)

      const newSteps = arrayMove(steps, oldIndex, newIndex)
      handleReorderSteps(newSteps)
    }
  }

  const renderList = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
    >
      <SortableContext items={steps.map(step => step.id)} strategy={verticalListSortingStrategy}>
        <nav>
          <Box sx={{ gap: 4, py: 4, display: 'flex', flexDirection: 'column' }}>
            {steps.map(step => (
              <StepItem
                key={step.id}
                step={step}
                selected={activeStep?.id === step.id}
                onClick={() => setActiveStepId(step.id)}
                onDelete={() => handleDeleteStep(step.id)}
              />
            ))}
          </Box>
        </nav>
      </SortableContext>
    </DndContext>
  )

  const renderAddButton = () => (
    <>
      <Button
        fullWidth
        size='large'
        color='inherit'
        onClick={handleCreateStep}
        sx={{
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
          backgroundColor: 'background.paper',
          justifyContent: 'flex-center',
          border: '1px solid rgba(124, 124, 124, 0.41)',
          borderRadius: 1,
          fontSize: '0.875rem',
          '&:hover': {
            backgroundColor: 'action.hover'
          }
        }}
      >
        Ajouter une étape
      </Button>
    </>
  )

  const hasSteps = !!steps.length

  return (
    <div>
      <Box sx={{ p: 2, gap: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography m={1} sx={{ textAlign: 'center' }} fontWeight={600} gutterBottom>
          Étapes du formulaire
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {hasSteps && renderList()}
          {renderAddButton()}
        </Box>
      </Box>
    </div>
  )
}
