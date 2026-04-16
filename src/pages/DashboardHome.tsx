import { Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import DashboardContentLayout from '../components/DashboardContentLayout'
import { useAppSelector } from '../store/hooks'

export default function DashboardHome() {
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)

  return (
    <DashboardContentLayout
      title={`Welcome back, ${user?.name ?? 'there'}`}
      description="Manage your availability, event types, and bookings below."
      maxWidth="xl"
    >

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
    </DashboardContentLayout>
  )
}
