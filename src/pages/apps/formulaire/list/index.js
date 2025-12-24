// ** React Imports
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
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

const FormulaireList = () => {
  const router = useRouter()

  // ** State
  const [loading, setLoading] = useState(true)
  const [requestTypes, setRequestTypes] = useState([])
  const [isCreating, setIsCreating] = useState(false)
  const hasFetched = useRef(false)

  // ** Fetch request types from API
  const fetchRequestTypes = useCallback(async () => {
    if (hasFetched.current) return

    try {
      hasFetched.current = true
      setLoading(true)
      const response = await axiosInstance.get('/api/request-type/all')

      if (response.data && response.data.requestTypes) {
        const mappedTypes = response.data.requestTypes.map(type => ({
          ...type,
          id: type._id
        }))
        setRequestTypes(mappedTypes)
      }
    } catch (error) {
      console.error('Error fetching request types:', error)
      setRequestTypes([])
      hasFetched.current = false
    } finally {
      setLoading(false)
    }
  }, [])

  // ** Handle create form
  const handleCreate = async () => {
    try {
      setIsCreating(true)

      const response = await axiosInstance.post('/api/request-type', {
        name: 'formulaire-' + new Date().toISOString(),
        description: '',
        steps: JSON.stringify([])
      })

      if (response.data && response.data.requestType && response.data.requestType._id) {
        toast.success('Formulaire créé avec succès')
        router.push(`/apps/formulaire/update?id=${response.data.requestType._id}`)
      } else {
        toast.error('Erreur lors de la création')
      }
    } catch (error) {
      console.error('Error creating form:', error)
      if (error?.response?.status === 403) {
        toast.error("Vous n'avez pas les permissions nécessaires pour créer un formulaire")
      } else {
        toast.error(error?.response?.data?.message || 'Erreur lors de la création')
      }
    } finally {
      setIsCreating(false)
    }
  }

  // ** Handle edit
  const handleEdit = id => {
    router.push(`/apps/formulaire/update?id=${id}`)
  }

  // ** Handle delete
  const handleDelete = useCallback(
    async id => {
      if (!confirm('Êtes-vous sûr de vouloir supprimer ce formulaire ?')) {
        return
      }

      try {
        const response = await axiosInstance.delete('/api/request-type', {
          data: { requestTypeId: id, isDeleted: true }
        })

        if (response.data && response.data.status === 200) {
          toast.success('Formulaire supprimé avec succès')
          hasFetched.current = false
          await fetchRequestTypes()
        } else {
          toast.error('Erreur lors de la suppression')
        }
      } catch (error) {
        console.error('Error deleting request type:', error)
        if (error?.response?.status === 403) {
          toast.error("Vous n'avez pas les permissions nécessaires pour supprimer un formulaire")
        } else {
          toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
        }
      }
    },
    [fetchRequestTypes]
  )

  useEffect(() => {
    fetchRequestTypes()
  }, [fetchRequestTypes])

  const columns = [
    {
      flex: 0.3,
      minWidth: 250,
      field: 'name',
      headerName: 'Nom',
      renderCell: ({ row }) => {
        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {row.name || 'N/A'}
          </Typography>
        )
      }
    },
    {
      flex: 0.4,
      minWidth: 300,
      field: 'description',
      headerName: 'Description',
      renderCell: ({ row }) => {
        return (
          <Typography noWrap sx={{ color: 'text.secondary' }}>
            {row.description || 'N/A'}
          </Typography>
        )
      }
    },
    {
      flex: 0.15,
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
      flex: 0.15,
      minWidth: 150,
      sortable: false,
      field: 'actions',
      headerName: 'Actions',
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={() => handleEdit(row._id)} size='small'>
            <Icon icon='tabler:edit' />
          </IconButton>
          <IconButton onClick={() => handleDelete(row._id)} size='small' sx={{ color: 'error.main' }}>
            <Icon icon='tabler:trash' />
          </IconButton>
        </Box>
      )
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title='Liste des formulaires'
            action={
              <Button
                variant='contained'
                onClick={handleCreate}
                disabled={isCreating}
                startIcon={<Icon icon='tabler:plus' />}
              >
                {isCreating ? 'Création...' : 'Créer un formulaire'}
              </Button>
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
              rows={requestTypes}
              columns={columns}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]}
            />
          )}
        </Card>
      </Grid>
    </Grid>
  )
}

export default FormulaireList
