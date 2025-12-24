import type { FormInput } from '../../../form-categories';

import Box from '@mui/material/Box';

import { FormElementRenderer } from '../form-element-renderer';

type FormElementItemOverlayProps = {
  element: FormInput;
};

export function FormElementItemOverlay({ element }: FormElementItemOverlayProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        borderRadius: 1,
        backgroundColor: 'background.paper',
        border: 'dashed',
        transform: 'scale(1.02)',
        borderColor: 'primary.main',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)',
        cursor: 'grabbing',
      }}
    >
      <Box sx={{ flex: 1, p: 2, width: '100%', pointerEvents: 'none' }}>
        <FormElementRenderer element={element} />
      </Box>
    </Box>
  );
}
