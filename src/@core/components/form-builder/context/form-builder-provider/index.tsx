import type { FormInput } from '../../form-categories'

import { v4 as uuidv4 } from 'uuid'
import isEqual from 'lodash/isEqual'
import { useMemo, useState, useCallback } from 'react'

import { FormBuilderContext } from '../form-builder-context'

// ----------------------------------------------------------------------

type Props = {
  children: React.ReactNode
  selectedForm: any
  initialActiveStepId?: string | null
}

const getSelectedElementHandler = (steps: any[], activeStepId: string | null, selectedElementId: string | null) => {
  if (!activeStepId || !selectedElementId || !steps.length) return null

  return (
    steps.find(step => step.id === activeStepId)?.elements?.find(element => element.id === selectedElementId) || null
  )
}

export function FormBuilderProvider({ children, selectedForm, initialActiveStepId = null }: Props) {
  const [steps, setSteps] = useState<any[]>(selectedForm.steps)
  const [activeStepId, setActiveStepId] = useState<string | null>(initialActiveStepId)
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
  const [formBuilderTitle, setFormBuilderTitle] = useState<string>(selectedForm.name)
  const isFormModified = !isEqual(selectedForm.steps, steps) || formBuilderTitle !== selectedForm.name

  const resetForm = useCallback(() => {
    setSteps(selectedForm.steps)
    setFormBuilderTitle(selectedForm.name)
  }, [selectedForm.steps, selectedForm.name])

  const handleDeleteStep = useCallback(
    (id: string) => {
      setSteps(prevSteps => {
        const deleteStep = prevSteps.filter(step => step.id !== id)
        if (activeStepId === id) {
          setActiveStepId(null)
        }

        return deleteStep
      })
    },
    [activeStepId]
  )

  const handleCreateStep = useCallback(() => {
    const randomId = uuidv4()

    const newStep: any = {
      id: randomId,
      name: `Étape ${steps.length + 1}`,
      elements: []
    }
    setSteps(prevSteps => [...prevSteps, newStep])
    setActiveStepId(randomId)
  }, [steps.length])

  const handleEditActiveStepName = useCallback(
    (newName: string) => {
      if (!activeStepId) return
      const currentActiveStep = steps.find(step => step.id === activeStepId)
      if (newName === currentActiveStep?.name) return
      setSteps(prevSteps => prevSteps.map(step => (step.id === activeStepId ? { ...step, name: newName } : step)))
    },
    [activeStepId, steps]
  )

  const handleReorderSteps = useCallback((newSteps: any[]) => {
    setSteps(newSteps)
  }, [])

  const handleMainPanelElementDrop = useCallback((element: FormInput, stepId: string) => {
    const newElementId = uuidv4()

    const translatedElement = {
      ...element,
      id: newElementId,
      label: element.label,
      ...(element.placeholder && {
        placeholder: element.placeholder
      })
    }
    setSteps(prevSteps =>
      prevSteps.map(step => {
        if (step.id === stepId) {
          const existingElements = step.elements || []

          return {
            ...step,
            elements: [...existingElements, translatedElement]
          }
        }

        return step
      })
    )
  }, [])

  const handleDeleteActiveStepElement = useCallback(
    (elementIndex: number) => {
      setSteps(prevSteps =>
        prevSteps.map(step => {
          if (step.id === activeStepId) {
            const elements = step.elements || []
            const updatedElements = elements.filter((_, index) => index !== elementIndex)

            return {
              ...step,
              elements: updatedElements
            }
          }

          return step
        })
      )
    },
    [activeStepId]
  )

  const handleReorderActiveStepElements = useCallback(
    (elements: FormInput[]) => {
      setSteps(prevSteps =>
        prevSteps.map(step => {
          if (step.id === activeStepId) {
            return {
              ...step,
              elements
            }
          }

          return step
        })
      )
    },
    [activeStepId]
  )

  const handleUpdateActiveStepElement = useCallback(
    (elementId: string, updates: Partial<FormInput>) => {
      if (!activeStepId) return
      setSteps(prevSteps =>
        prevSteps.map(step => {
          if (step.id === activeStepId) {
            const elements = step.elements || []

            const updatedElements = elements.map(element =>
              element.id === elementId ? { ...element, ...updates } : element
            )

            return {
              ...step,
              elements: updatedElements
            }
          }

          return step
        })
      )
    },
    [activeStepId]
  )

  const isElementModified = useCallback(() => {
    const originalSelectedElement = getSelectedElementHandler(selectedForm.steps, activeStepId, selectedElementId)

    const currentSelectedElement = getSelectedElementHandler(steps, activeStepId, selectedElementId)

    if (!originalSelectedElement || !currentSelectedElement) return false

    const elementChanged = !isEqual(originalSelectedElement, currentSelectedElement)
    const titleChanged = formBuilderTitle !== selectedForm.name

    return elementChanged || titleChanged
  }, [selectedElementId, activeStepId, selectedForm.steps, selectedForm.name, steps, formBuilderTitle])

  const resetSelectedElement = useCallback(() => {
    const originalSelectedElement = getSelectedElementHandler(selectedForm.steps, activeStepId, selectedElementId)

    if (!originalSelectedElement) return

    handleUpdateActiveStepElement(originalSelectedElement.id, originalSelectedElement)
  }, [selectedElementId, activeStepId, selectedForm.steps, handleUpdateActiveStepElement])

  const memoizedValue = useMemo(() => {
    const selectedElement = getSelectedElementHandler(steps, activeStepId, selectedElementId) || null

    return {
      formId: selectedForm.formId,
      selectedElement,
      setSelectedElementId,
      isElementModified,
      resetSelectedElement,
      formStatus: selectedForm.formStatus,
      formBuilderTitle,
      setFormBuilderTitle,
      steps,
      activeStepId,
      activeStep: steps.find(step => step.id === activeStepId) || null,
      isFormModified,
      setSteps,
      setActiveStepId,
      handleDeleteStep,
      handleCreateStep,
      handleEditActiveStepName,
      handleReorderSteps,
      handleMainPanelElementDrop,
      handleDeleteActiveStepElement,
      handleReorderActiveStepElements,
      handleUpdateActiveStepElement,
      resetForm
    }
  }, [
    selectedForm.formId,
    selectedElementId,
    isElementModified,
    resetSelectedElement,
    selectedForm.formStatus,
    steps,
    activeStepId,
    isFormModified,
    handleDeleteStep,
    handleCreateStep,
    handleEditActiveStepName,
    handleReorderSteps,
    handleMainPanelElementDrop,
    handleDeleteActiveStepElement,
    handleReorderActiveStepElements,
    handleUpdateActiveStepElement,
    resetForm,
    formBuilderTitle,
    setFormBuilderTitle
  ])

  return <FormBuilderContext.Provider value={memoizedValue}>{children}</FormBuilderContext.Provider>
}
