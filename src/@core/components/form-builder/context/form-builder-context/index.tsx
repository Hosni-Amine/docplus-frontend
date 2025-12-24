import type { FormBuilderContextValue } from '../types'

import { createContext } from 'react'

// ----------------------------------------------------------------------

export const FormBuilderContext = createContext<FormBuilderContextValue | undefined>(undefined)
