import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export default function DashboardHome() {
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600 }} gutterBottom>
        Welcome back, {user?.name}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        Manage your availability, event types, and bookings below.
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        {[
          { label: 'My Availability', path: '/dashboard/availability', desc: 'Set your weekly schedule' },
          { label: 'Event Types', path: '/dashboard/event-types', desc: 'Manage your meeting types' },
          { label: 'Bookings', path: '/dashboard/bookings', desc: 'View upcoming appointments' },
        ].map((item) => (
          <Card key={item.path} variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600 }} gutterBottom>
                {item.label}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                {item.desc}
              </Typography>
              <Button variant="outlined" size="small" onClick={() => navigate(item.path)}>
                Go
              </Button>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  )
}
