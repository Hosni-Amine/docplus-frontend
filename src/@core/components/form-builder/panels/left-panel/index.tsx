import { useMemo, useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { formCategories } from '../../form-categories'
import { FormSearchHeader, FormCategoriesList } from '../../components/index'

// ----------------------------------------------------------------------

export function LeftPanel() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
  }

  const handleCategoryToggle = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId)
  }

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return formCategories
    }

    const query = searchQuery.toLowerCase()

    return formCategories
      .map(category => ({
        ...category,
        inputs: category.inputs.filter(input => {
          const label = input.label.toLowerCase()

          return label.includes(query)
        })
      }))
      .filter(category => category.inputs.length > 0)
  }, [searchQuery])

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography m={1} sx={{ textAlign: 'center' }} fontWeight={600} gutterBottom>
        Éléments de formulaire
      </Typography>
      <FormSearchHeader searchQuery={searchQuery} onSearchChange={handleSearchChange} />
      {filteredCategories.length > 0 ? (
        <FormCategoriesList
          categories={filteredCategories}
          expandedCategory={expandedCategory}
          onCategoryToggle={handleCategoryToggle}
        />
      ) : (
        <Box
          sx={{
            p: 1,
            px: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px'
          }}
        >
          <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>Aucune catégorie trouvée</Box>
        </Box>
      )}
    </Box>
  )
}
