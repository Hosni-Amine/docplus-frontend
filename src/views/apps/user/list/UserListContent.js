// ** React Imports
import { useState, useCallback } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'

// ** Components
import TableHeader from 'src/views/apps/user/list/TableHeader'
import UserFilters from 'src/views/apps/user/list/UserFilters'
import UserListTable from 'src/views/apps/user/list/UserListTable'
import AddUserDrawer from 'src/views/apps/user/list/AddUserDrawer'
import EditUserDrawer from 'src/views/apps/user/list/EditUserDrawer'

// ** API Import
import axiosInstance from 'src/configs/axios.config'

const UserListContent = ({
  users,
  loading,
  paginationModel,
  onPaginationModelChange,
  paginatorInfo,
  filters,
  onFiltersChange,
  onRefresh
}) => {
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [editUserOpen, setEditUserOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)

  const handleDelete = useCallback(
    async id => {
      try {
        await axiosInstance.patch(`/api/user/delete/${id}`)
        onRefresh()
      } catch (error) {
        console.error('Error deleting user:', error)
        alert("Erreur lors de la suppression de l'utilisateur")
      }
    },
    [onRefresh]
  )

  const handleEdit = useCallback(async id => {
    try {
      const response = await axiosInstance.get(`/api/user/${id}`)
      if (response.data && response.data.user) {
        setSelectedUser(response.data.user)
        setEditUserOpen(true)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      alert("Erreur lors du chargement de l'utilisateur")
    }
  }, [])

  const toggleAddUserDrawer = () => setAddUserOpen(!addUserOpen)

  const toggleEditUserDrawer = () => {
    setEditUserOpen(!editUserOpen)
    if (!editUserOpen) {
      setSelectedUser(null)
    }
  }

  return (
    <Grid item xs={12}>
      <Card>
        <UserFilters
          role={filters.role}
          onRoleChange={value => onFiltersChange({ ...filters, role: value })}
          searchValue={filters.search}
          onSearchChange={value => onFiltersChange({ ...filters, search: value })}
          onAddUser={toggleAddUserDrawer}
        />
        <Divider sx={{ m: '0 !important' }} />
        <TableHeader
          value={filters.search}
          handleFilter={value => onFiltersChange({ ...filters, search: value })}
          toggle={toggleAddUserDrawer}
        />
        <UserListTable
          users={users}
          loading={loading}
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationModelChange}
          paginatorInfo={paginatorInfo}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </Card>

      <AddUserDrawer open={addUserOpen} toggle={toggleAddUserDrawer} onUserAdded={onRefresh} />
      <EditUserDrawer open={editUserOpen} toggle={toggleEditUserDrawer} user={selectedUser} onUserUpdated={onRefresh} />
    </Grid>
  )
}

export default UserListContent
