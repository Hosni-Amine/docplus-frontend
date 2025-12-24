import type { FormCategory } from '../../../form-categories'

import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Accordion from '@mui/material/Accordion'
import Typography from '@mui/material/Typography'
import AccordionSummary from '@mui/material/AccordionSummary'
import AccordionDetails from '@mui/material/AccordionDetails'

import { FormElementItem } from '../form-element-item'

// ----------------------------------------------------------------------

interface FormCategoryAccordionProps {
  category: FormCategory
  isExpanded: boolean
  onToggle: (categoryId: string) => void
}

export function FormCategoryAccordion({ category, isExpanded, onToggle }: FormCategoryAccordionProps) {
  return (
    <Box
      sx={{
        borderTop: '1px solid rgba(124, 124, 124, 0.41)'
      }}
    >
      <Accordion
        key={category.id}
        expanded={isExpanded}
        onChange={() => onToggle(category.id)}
        disableGutters
        sx={{
          py: 1,
          px: 0
        }}
      >
        <AccordionSummary>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
            <Box>
              <Typography variant='subtitle2' fontWeight={600}>
                {category.name}
              </Typography>
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ p: 0 }}>
          <List>
            {category.inputs.map((input, index) => (
              <FormElementItem input={input} key={index} />
            ))}
          </List>
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}
