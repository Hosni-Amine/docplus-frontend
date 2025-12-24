import type { ReactNode } from 'react'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import type { FormInput } from '../../form-categories'

import { useState } from 'react'
import { useSensor, useSensors, DndContext, DragOverlay, PointerSensor, rectIntersection } from '@dnd-kit/core'

import { findElementById } from '../../form-categories'
import { FormElementDragOverlay } from '../left-panel/form-element-drag-overlay'

// ----------------------------------------------------------------------

type FormBuilderDndContextProps = {
  children: ReactNode
  onElementDrop?: (element: FormInput, stepId: string) => void
}

export function FormBuilderDndContext({ children, onElementDrop }: FormBuilderDndContextProps) {
  const [draggedElement, setDraggedElement] = useState<FormInput | null>(null)

  const sensors = useSensors(useSensor(PointerSensor))

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const element = findElementById(active.id as string)
    setDraggedElement(element)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id || over.data.current?.type !== 'step') {
      setDraggedElement(null)

      return
    }
    const element = findElementById(active.id as string)
    if (element && onElementDrop) {
      onElementDrop(element, over.id as string)
    }
    setDraggedElement(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {children}

      <DragOverlay>{draggedElement ? <FormElementDragOverlay element={draggedElement} /> : null}</DragOverlay>
    </DndContext>
  )
}
