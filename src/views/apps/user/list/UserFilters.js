// ** React Imports
import { useCallback } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import CustomTextField from 'src/@core/components/mui/text-field'

const UserFilters = ({ role, onRoleChange, searchValue, onSearchChange, onAddUser }) => {
  const handleRoleChange = useCallback(
    e => {
      onRoleChange(e.target.value)
    },
    [onRoleChange]
  )

  return (
    <>
      <CardHeader title='Search Filters' />
      <CardContent>
        <Grid container spacing={6}>
          <Grid item sm={4} xs={12}>
            <CustomTextField
              select
              fullWidth
              defaultValue='Select Role'
              SelectProps={{
                value: role,
                displayEmpty: true,
                onChange: handleRoleChange
              }}
            >
              <MenuItem value=''>Tous les rôles</MenuItem>
              <MenuItem value='ADMIN'>Admin</MenuItem>
              <MenuItem value='VALIDATEUR'>Validateur</MenuItem>
              <MenuItem value='DEMANDEUR'>Demandeur</MenuItem>
            </CustomTextField>
          </Grid>
        </Grid>
      </CardContent>
    </>
  )
}

export default UserFilters
