import type { FormInput } from '../form-categories'

export type FormBuilderContextValue = {
  formId: string
  formStatus: any
  formBuilderTitle: string
  steps: any[]
  activeStepId: string | null
  activeStep: any | null
  selectedElement: FormInput | null
  isFormModified: boolean
  isElementModified: () => boolean
  resetSelectedElement: () => void
  setFormBuilderTitle: (title: string) => void
  setSteps: (steps: any[]) => void
  setActiveStepId: (id: string | null) => void
  setSelectedElementId: (id: string | null) => void
  handleDeleteStep: (id: string) => void
  handleCreateStep: () => void
  handleEditActiveStepName: (newName: string) => void
  handleReorderSteps: (newSteps: any[]) => void
  handleMainPanelElementDrop: (element: FormInput, stepId: string) => void
  handleDeleteActiveStepElement: (elementIndex: number) => void
  handleReorderActiveStepElements: (elements: FormInput[]) => void
  handleUpdateActiveStepElement: (elementId: string, element: FormInput) => void
  resetForm: () => void
}
