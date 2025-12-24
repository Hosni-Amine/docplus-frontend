import TextField from '@mui/material/TextField'

// ----------------------------------------------------------------------

interface FormSearchHeaderProps {
  searchQuery: string
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export function FormSearchHeader({ searchQuery, onSearchChange }: FormSearchHeaderProps) {
  return (
    <TextField
      fullWidth
      size='medium'
      value={searchQuery}
      onChange={onSearchChange}
      placeholder='Rechercher des éléments...'
    />
  )
}
