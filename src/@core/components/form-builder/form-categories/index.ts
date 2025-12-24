export interface FormInput {
  id: string
  type: string
  label: string
  icon: string
  description?: string
  placeholder?: string
  required?: boolean
  maxLength?: number
  rows?: number
  min?: number
  max?: number
  step?: number
  accept?: string[]
  multiple?: boolean
  precision?: number
  defaultValue?: string
  isFlat?: boolean
  withDescription?: boolean
}

export interface FormCategory {
  id: string
  name: string
  icon: string
  inputs: FormInput[]
}

export function findElementById(id: string): FormInput | null {
  for (const category of formCategories) {
    const element = category.inputs.find(input => input.id === id)
    if (element) {
      return element
    }
  }

  return null
}

export const formCategories: FormCategory[] = [
  {
    id: 'basicInputs',
    name: 'Entrées de base',
    icon: 'ion:text-outline',
    inputs: [
      {
        id: 'text',
        icon: 'solar:text-field-focus-outline',
        type: 'text',
        label: 'Texte',
        placeholder: 'Entrez du texte',
        required: false
      },
      {
        id: 'textArea',
        type: 'textArea',
        label: 'Zone de texte',
        icon: 'solar:clipboard-text-outline',
        placeholder: 'Entrez du texte',
        rows: 4,
        required: false
      },
      {
        id: 'email',
        type: 'email',
        label: 'Email',
        icon: 'lets-icons:e-mail',
        placeholder: 'Entrez votre email',
        required: false
      },
      {
        id: 'number',
        type: 'number',
        label: 'Nombre',
        icon: 'fluent-emoji-high-contrast:input-numbers',
        placeholder: 'Entrez un nombre',
        required: false
      }
    ]
  },
  {
    id: 'dateTimeInputs',
    name: 'Date et heure',
    icon: 'solar:calendar-outline',
    inputs: [
      {
        id: 'datePicker',
        type: 'datePicker',
        label: 'Sélecteur de date',
        icon: 'bi:calendar-date',
        required: false
      }
    ]
  },
  {
    id: 'uploadInputs',
    name: 'Téléchargement de fichiers',
    icon: 'flowbite:upload-outline',
    inputs: [
      {
        id: 'fileUpload',
        type: 'fileUpload',
        label: 'Téléchargement de fichier',
        icon: 'akar-icons:attach',
        accept: ['*/*'],
        required: false,
        multiple: false,
        placeholder: 'Choisissez un fichier'
      }
    ]
  }
]
