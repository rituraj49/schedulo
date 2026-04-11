import { Box, Button, Container, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export default function LandingPage() {
  const { token, user } = useAppSelector((s) => s.auth
  )
  const navigate = useNavigate()

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 3,
        }}
      >
        <Typography variant="h2" component="h1" sx={{ fontWeight: 700 }}>
          Schedulo
        </Typography>
        <Typography variant="h5" sx={{ color: 'text.secondary' }}>
          Schedule appointments easily — set your availability, share a link, done.
        </Typography>

        {
          token && user ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: "center", spacing: 2, mt: 2 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            </Stack>
          ) : (
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: "center", spacing: 2, mt: 2 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/signup')}
              >
                Sign Up as Host
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/login')}
              >
                Log In
              </Button>
            </Stack>
          )
        }

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, mt: 6, gap: 3, textAlign: "left" }}>
          {[
            { title: 'Set Availability', desc: 'Define your weekly schedule once and let attendees pick what works.' },
            { title: 'Create Event Types', desc: 'Different meeting lengths, buffers, and formats — all configurable.' },
            { title: 'Share a Link', desc: 'Send one link. Attendees book directly without back-and-forth emails.' },
          ].map((f) => (
            <Box key={f.title} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }} gutterBottom>
                {f.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {f.desc}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Container>
  )
}
