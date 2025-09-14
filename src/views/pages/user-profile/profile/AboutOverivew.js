// ** MUI Components
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import { useTranslation } from 'react-i18next'

const renderList = arr => {
  if (arr && arr.length) {
    return arr.map((item, index) => {
      // Add null checks for property and value
      const property = item?.property || ''
      const value = item?.value || ''

      return (
        <Box
          key={index}
          sx={{
            display: 'flex',
            '&:not(:last-of-type)': { mb: 3 },
            '& svg': { color: 'text.secondary' }
          }}
        >
          <Box sx={{ display: 'flex', mr: 2 }}>
            <Icon fontSize='1.25rem' icon={item?.icon || 'tabler:info-circle'} />
          </Box>

          <Box sx={{ columnGap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {`${property.charAt(0).toUpperCase() + property.slice(1)}:`}
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>{value.charAt(0).toUpperCase() + value.slice(1)}</Typography>
          </Box>
        </Box>
      )
    })
  } else {
    return null
  }
}

const renderTeams = arr => {
  if (arr && arr.length) {
    return arr.map((item, index) => {
      // Add null checks for property and value
      const property = item?.property || ''
      const value = item?.value || ''

      return (
        <Box
          key={index}
          sx={{
            display: 'flex',
            alignItems: 'center',
            '&:not(:last-of-type)': { mb: 3 },
            '& svg': { color: `${item?.color || 'primary'}.main` }
          }}
        >
          <Icon fontSize='1.25rem' icon={item?.icon || 'tabler:users'} />

          <Typography sx={{ mx: 2, fontWeight: 500, color: 'text.secondary' }}>
            {property.charAt(0).toUpperCase() + property.slice(1)}
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>{value.charAt(0).toUpperCase() + value.slice(1)}</Typography>
        </Box>
      )
    })
  } else {
    return null
  }
}

const AboutOverivew = props => {
  const { t } = useTranslation()
  const { teams, about, contacts, overview } = props

  // Add null checks for all props
  if (!props || (!about && !contacts && !teams && !overview)) {
    return (
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant='body2' sx={{ color: 'text.disabled', textAlign: 'center' }}>
                {t('userProfile.profile.noData')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ mb: 6 }}>
              <Typography variant='body2' sx={{ mb: 4, color: 'text.disabled', textTransform: 'uppercase' }}>
                {t('userProfile.profile.about')}
              </Typography>
              {renderList(about)}
            </Box>
            <Box sx={{ mb: 6 }}>
              <Typography variant='body2' sx={{ mb: 4, color: 'text.disabled', textTransform: 'uppercase' }}>
                {t('userProfile.profile.contacts')}
              </Typography>
              {renderList(contacts)}
            </Box>
            <div>
              <Typography variant='body2' sx={{ mb: 4, color: 'text.disabled', textTransform: 'uppercase' }}>
                {t('userProfile.profile.teams')}
              </Typography>
              {renderTeams(teams)}
            </div>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <div>
              <Typography variant='body2' sx={{ mb: 4, color: 'text.disabled', textTransform: 'uppercase' }}>
                {t('userProfile.profile.overview')}
              </Typography>
              {renderList(overview)}
            </div>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default AboutOverivew
