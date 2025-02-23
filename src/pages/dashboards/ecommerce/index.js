// ** MUI Import
import Grid from '@mui/material/Grid'

// ** Demo Component Imports
import EcommerceProfit from 'src/views/dashboards/ecommerce/EcommerceProfit'
import EcommerceOrders from 'src/views/dashboards/ecommerce/EcommerceOrders'
import EcommerceExpenses from 'src/views/dashboards/ecommerce/EcommerceExpenses'
import PatientsStats from 'src/views/dashboards/ecommerce/PatientsStats'
import EcommerceInvoiceTable from 'src/views/dashboards/ecommerce/EcommerceInvoiceTable'
import EcommerceTransactions from 'src/views/dashboards/ecommerce/EcommerceTransactions'
import PatientsRevenueReport from 'src/views/dashboards/ecommerce/PatientsRevenueReport'
import EcommerceEarningReports from 'src/views/dashboards/ecommerce/EcommerceEarningReports'
import EcommerceGeneratedLeads from 'src/views/dashboards/ecommerce/EcommerceGeneratedLeads'
import LatestPatientPay from 'src/views/dashboards/ecommerce/LatestPatientPay'
import EcommerceCongratulationsJohn from 'src/views/dashboards/ecommerce/EcommerceCongratulationsJohn'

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
        {/* <Grid item xs={12} md={6} lg={4}>
          <EcommerceOrders />
        </Grid> */}
        {/* <Grid item xs={12} md={6} lg={4}>
          <EcommerceTransactions />
        </Grid> */}
        {/* <Grid item xs={12} lg={8}>
          <EcommerceInvoiceTable />
        </Grid> */}
      </Grid>
    </ApexChartWrapper>
  )
}

export default EcommerceDashboard
