import type { FormInput, FormCategory } from '../../../form-categories'

import Box from '@mui/material/Box'

import { FormCategoryAccordion } from '../form-category-accordion'

// ----------------------------------------------------------------------

type FormCategoriesListProps = {
  categories: FormCategory[]
  expandedCategory: string | null
  onCategoryToggle: (categoryId: string) => void
  onInputDrag?: (input: FormInput) => void
}

export function FormCategoriesList({ categories, expandedCategory, onCategoryToggle }: FormCategoriesListProps) {
  return (
    <Box sx={{ p: 1, px: 0, display: 'flex', flexDirection: 'column' }}>
      {categories.map(category => (
        <FormCategoryAccordion
          key={category.id}
          category={category}
          isExpanded={expandedCategory === category.id}
          onToggle={onCategoryToggle}
        />
      ))}
    </Box>
  )
}
