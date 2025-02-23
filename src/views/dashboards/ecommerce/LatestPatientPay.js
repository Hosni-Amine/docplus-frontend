// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// ** Custom Components Imports
import OptionsMenu from 'src/@core/components/option-menu'

const data = [
  {
    amount: '$350.00',
    title: 'John Smith',
    subtitle: 'Payment ID: #PAY-4567',
    imgSrc: '/images/avatars/1.png'
  },
  {
    amount: '$180.50',
    title: 'Sarah Johnson',
    subtitle: 'Payment ID: #PAY-3456',
    imgSrc: '/images/avatars/2.png'
  },
  {
    amount: '$420.00',
    title: 'Michael Brown',
    subtitle: 'Payment ID: #PAY-9485',
    imgSrc: '/images/avatars/3.png'
  },
  {
    amount: '$150.00',
    subtitle: 'Payment ID: #PAY-2345',
    title: 'Emma Wilson',
    imgSrc: '/images/avatars/4.png'
  },
  {
    amount: '$275.40',
    title: 'James Davis',
    subtitle: 'Payment ID: #PAY-8959',
    imgSrc: '/images/avatars/5.png'
  },
  {
    amount: '$195.00',
    subtitle: 'Payment ID: #PAY-7892',
    title: 'Lisa Anderson',
    imgSrc: '/images/avatars/6.png'
  }
]

const LatestPatientPay = () => {
  return (
    <Card>
      <CardHeader
        title='Latest Payments'
        subheader='Total Payments: $1,570.90'
        action={
          <OptionsMenu
            iconButtonProps={{ size: 'small', sx: { color: 'text.disabled' } }}
            options={['Amount - low to high', 'Amount - high to low', 'Most recent']}
          />
        }
      />
      <CardContent>
        {data.map((item, index) => {
          return (
            <Box
              key={item.title}
              sx={{
                display: 'flex',
                '& img': { mr: 4 },
                alignItems: 'center',
                mb: index !== data.length - 1 ? 4.75 : undefined
              }}
            >
              <img width={46} src={item.imgSrc} alt={item.title} />

              <Box
                sx={{
                  rowGap: 1,
                  columnGap: 4,
                  width: '100%',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <Typography variant='h6'>{item.title}</Typography>
                  <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.disabled' }}>
                    {item.subtitle}
                  </Typography>
                </Box>
                <Typography sx={{ color: 'text.secondary' }}>{item.amount}</Typography>
              </Box>
            </Box>
          )
        })}
      </CardContent>
    </Card>
  )
}

export default LatestPatientPay
