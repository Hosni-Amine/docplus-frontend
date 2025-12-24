import { useContext } from 'react'

import { FormBuilderContext } from '../form-builder-context'

// ----------------------------------------------------------------------

export function useFormBuilderContext() {
  const context = useContext(FormBuilderContext)

  if (!context) {
    throw new Error('useFormBuilderContext: Context must be used inside FormBuilderProvider')
  }

  return context
}
