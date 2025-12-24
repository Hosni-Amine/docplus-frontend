// ** React Imports
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import IconButton from '@mui/material/IconButton'
import { DataGrid } from '@mui/x-data-grid'
import CircularProgress from '@mui/material/CircularProgress'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** API Import
import axiosInstance from 'src/configs/axios.config'
import toast from 'react-hot-toast'

// ** Auth Import
import { useAuth } from 'src/auth'

const DemandesList = () => {
  const router = useRouter()
  const { user } = useAuth()

  // ** State
  const [loading, setLoading] = useState(true)
  const [requests, setRequests] = useState([])
  const [statusMenuAnchor, setStatusMenuAnchor] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const hasFetched = useRef(false)

  const isDemandeur = user?.role === 'DEMANDEUR'
  const canChangeStatus = user?.role === 'ADMIN' || user?.role === 'VALIDATEUR'

  // ** Fetch requests from API
  const fetchRequests = useCallback(async () => {
    if (hasFetched.current) return

    try {
      hasFetched.current = true
      setLoading(true)
      const response = await axiosInstance.get('/api/request')

      if (response.data && response.data.requests) {
        const mappedRequests = response.data.requests.map(request => ({
          ...request,
          id: request._id
        }))
        setRequests(mappedRequests)
      }
    } catch (error) {
      console.error('Error fetching requests:', error)
      toast.error('Erreur lors du chargement des demandes')
      setRequests([])
      hasFetched.current = false
    } finally {
      setLoading(false)
    }
  }, [])

  // ** Handle create
  const handleCreate = () => {
    router.push('/apps/demandes/create')
  }

  // ** Handle view
  const handleView = id => {
    router.push(`/apps/demandes/view?id=${id}`)
  }

  // ** Handle delete
  const handleDelete = useCallback(
    async id => {
      if (!confirm('Êtes-vous sûr de vouloir supprimer cette demande ?')) {
        return
      }

      try {
        const response = await axiosInstance.delete('/api/request', {
          data: { requestId: id, isDeleted: true }
        })

        if (response.data && response.data.status === 200) {
          toast.success('Demande supprimée avec succès')
          hasFetched.current = false
          fetchRequests()
        } else {
          toast.error('Erreur lors de la suppression')
        }
      } catch (error) {
        console.error('Error deleting request:', error)
        toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
      }
    },
    [fetchRequests]
  )

  // ** Handle status change
  const handleStatusClick = (event, request) => {
    setStatusMenuAnchor(event.currentTarget)
    setSelectedRequest(request)
  }

  const handleStatusClose = () => {
    setStatusMenuAnchor(null)
    setSelectedRequest(null)
  }

  const handleStatusChange = useCallback(
    async newStatus => {
      if (!selectedRequest) return

      try {
        const response = await axiosInstance.patch('/api/request', {
          id: selectedRequest._id,
          status: newStatus
        })

        if (response.data && response.data.status === 200) {
          toast.success('Statut modifié avec succès')
          hasFetched.current = false
          fetchRequests()
        } else {
          toast.error('Erreur lors de la modification du statut')
        }
      } catch (error) {
        console.error('Error updating status:', error)
        toast.error(error?.response?.data?.message || 'Erreur lors de la modification du statut')
      } finally {
        handleStatusClose()
      }
    },
    [selectedRequest, fetchRequests]
  )

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const columns = [
    {
      flex: 0.2,
      minWidth: 150,
      field: 'reference',
      headerName: 'Référence',
      renderCell: ({ row }) => {
        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {row.reference || 'N/A'}
          </Typography>
        )
      }
    },
    {
      flex: 0.3,
      minWidth: 200,
      field: 'title',
      headerName: 'Titre',
      renderCell: ({ row }) => {
        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {row.title || 'N/A'}
          </Typography>
        )
      }
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'status',
      headerName: 'Statut',
      renderCell: ({ row }) => {
        const getStatusColor = status => {
          switch (status) {
            case 'PENDING':
              return 'info'
            case 'APPROVED':
              return 'success'
            case 'REJECTED':
              return 'error'
            case 'COMPLETED':
              return 'success'
            default:
              return 'default'
          }
        }

        const getStatusLabel = status => {
          switch (status) {
            case 'PENDING':
              return 'En attente'
            case 'APPROVED':
              return 'Approuvé'
            case 'REJECTED':
              return 'Rejeté'
            case 'COMPLETED':
              return 'Terminé'
            default:
              return status
          }
        }

        return (
          <Box
            onClick={canChangeStatus ? e => handleStatusClick(e, row) : undefined}
            sx={{
              display: 'flex',
              alignItems: 'center',
              px: 2,
              py: 0.5,
              borderRadius: 1,
              bgcolor: theme => `${theme.palette[getStatusColor(row.status)]?.main}20`,
              color: theme => theme.palette[getStatusColor(row.status)]?.main,
              cursor: canChangeStatus ? 'pointer' : 'default',
              '&:hover': canChangeStatus
                ? {
                    bgcolor: theme => `${theme.palette[getStatusColor(row.status)]?.main}30`
                  }
                : {}
            }}
          >
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              {getStatusLabel(row.status)}
            </Typography>
            {canChangeStatus && <Icon icon='tabler:chevron-down' style={{ marginLeft: 8, fontSize: 16 }} />}
          </Box>
        )
      }
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'createdBy',
      headerName: 'Créé par',
      renderCell: ({ row }) => {
        const creatorName = row.createdBy?.fullname || row.createdBy?.email || 'N/A'

        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {creatorName}
          </Typography>
        )
      }
    },
    {
      flex: 0.2,
      minWidth: 150,
      field: 'created_at',
      headerName: 'Date de création',
      renderCell: ({ row }) => {
        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {row.created_at ? new Date(row.created_at).toLocaleDateString() : 'N/A'}
          </Typography>
        )
      }
    },
    {
      flex: 0.2,
      minWidth: 150,
      sortable: false,
      field: 'actions',
      headerName: 'Actions',
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <IconButton onClick={() => handleView(row._id)} size='small' sx={{ color: 'primary.main' }}>
            <Icon icon='tabler:eye' />
          </IconButton>
          {(isDemandeur && row.createdBy?._id === user?._id && row.status === 'PENDING') || canChangeStatus ? (
            <IconButton onClick={() => handleDelete(row._id)} size='small' sx={{ color: 'error.main' }}>
              <Icon icon='tabler:trash' />
            </IconButton>
          ) : null}
        </Box>
      )
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title='Liste des demandes'
            action={
              isDemandeur && (
                <Button variant='contained' onClick={handleCreate} startIcon={<Icon icon='tabler:plus' />}>
                  Créer une demande
                </Button>
              )
            }
          />
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress />
            </Box>
          ) : (
            <DataGrid
              autoHeight
              rowHeight={62}
              rows={requests}
              columns={columns}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]}
            />
          )}
        </Card>
      </Grid>

      {/* Status Change Menu */}
      <Menu
        anchorEl={statusMenuAnchor}
        open={Boolean(statusMenuAnchor)}
        onClose={handleStatusClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
      >
        <MenuItem onClick={() => handleStatusChange('PENDING')}>
          <Icon icon='tabler:clock' style={{ marginRight: 8 }} />
          En attente
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('APPROVED')}>
          <Icon icon='tabler:check' style={{ marginRight: 8 }} />
          Approuvé
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('REJECTED')}>
          <Icon icon='tabler:x' style={{ marginRight: 8 }} />
          Rejeté
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('COMPLETED')}>
          <Icon icon='tabler:file-text' style={{ marginRight: 8 }} />
          Terminé
        </MenuItem>
      </Menu>
    </Grid>
  )
}

export default DemandesList

DemandesList.acl = {
  action: 'read',
  subject: 'request'
}
