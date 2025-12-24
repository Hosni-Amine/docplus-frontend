// ** MUI Import
import Grid from '@mui/material/Grid'

// ** Demo Component Imports
import PatientsStats from 'src/views/dashboards/ecommerce/PatientsStats'
import PatientsRevenueReport from 'src/views/dashboards/ecommerce/PatientsRevenueReport'
import LatestPatientPay from 'src/views/dashboards/ecommerce/LatestPatientPay'

// ** Custom Component Import
import ApexChartWrapper from 'src/@core/styles/libs/react-apexcharts'

const EcommerceDashboard = () => {
  return (
    <ApexChartWrapper>
      <Grid container spacing={6}>
        <Grid item xs={12} md={12}>
          <PatientsStats />
        </Grid>

        <Grid item xs={12} lg={8}>
          <PatientsRevenueReport />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <LatestPatientPay />
        </Grid>
      </Grid>
    </ApexChartWrapper>
  )
}

export default EcommerceDashboard
