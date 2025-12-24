// ** React Imports
import { useState, useEffect, useRef } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** API Import
import axiosInstance from 'src/configs/axios.config'

// ** Components
import UserListContent from 'src/views/apps/user/list/UserListContent'

const UserList = ({ apiData }) => {
  // ** State - Reduced to only essential state
  const [filters, setFilters] = useState({ role: '', search: '' })
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [paginatorInfo, setPaginatorInfo] = useState(null)
  const isFetching = useRef(false)

  // ** Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      // Prevent duplicate fetches
      if (isFetching.current) return

      try {
        isFetching.current = true
        setLoading(true)
        const skip = paginationModel.page * paginationModel.pageSize

        const requestBody = {
          fullname: filters.search || undefined,
          role: filters.role || undefined,
          limit: paginationModel.pageSize,
          skip: skip,
          isDeleted: false
        }

        // Remove undefined values
        Object.keys(requestBody).forEach(key => requestBody[key] === undefined && delete requestBody[key])

        const response = await axiosInstance.post('/api/user/with-pagination', requestBody)

        if (response.data && response.data.data) {
          const mappedUsers = response.data.data.map(user => ({
            ...user,
            id: user._id
          }))
          setUsers(mappedUsers)
          setPaginatorInfo(response.data.paginatorInfo)
        }
      } catch (error) {
        console.error('Error fetching users:', error)
        setUsers([])
      } finally {
        setLoading(false)
        isFetching.current = false
      }
    }

    fetchUsers()
  }, [paginationModel, filters])

  const handleRefresh = () => {
    isFetching.current = false

    setPaginationModel(prev => ({ ...prev }))
  }

  return (
    <Grid container spacing={6.5}>
      <Grid item xs={12}>
        {apiData && (
          <Grid container spacing={6}>
            {apiData.statsHorizontalWithDetails?.map((item, index) => {
              return (
                <Grid item xs={12} md={3} sm={6} key={index}>
                  <CardStatsHorizontalWithDetails {...item} />
                </Grid>
              )
            })}
          </Grid>
        )}
      </Grid>
      <UserListContent
        users={users}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        paginatorInfo={paginatorInfo}
        filters={filters}
        onFiltersChange={setFilters}
        onRefresh={handleRefresh}
      />
    </Grid>
  )
}

export const getStaticProps = async () => {
  // Optional: You can still fetch statistics if needed
  let apiData = null
  try {
    const res = await axiosInstance.get('/cards/statistics')
    apiData = res.data
  } catch (error) {
    console.error('Error fetching statistics:', error)
  }

  return {
    props: {
      apiData
    }
  }
}

export default UserList
