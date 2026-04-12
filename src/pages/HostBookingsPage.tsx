import { useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import ApiErrorAlert from '../components/ApiErrorAlert'
import { fetchBookingsForHostThunk } from '../store/bookingSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
    : '—'

const statusTone: Record<string, { label: string; color: string }> = {
  CONFIRMED: { label: 'Confirmed', color: 'primary' },
  PENDING: { label: 'Pending', color: 'warning' },
  CANCELLED: { label: 'Cancelled', color: 'error' },
}

export default function HostBookingsPage() {
  const dispatch = useAppDispatch()
  const { hostBookings, hostBookingsStatus, hostBookingsError } = useAppSelector((s) => s.booking)
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    if (hostBookingsStatus === 'idle' && hostBookings.length === 0) {
      dispatch(fetchBookingsForHostThunk())
    }
  }, [dispatch, hostBookingsStatus, hostBookings.length])

  const closeCopySnackbar = () => setCopyMessage('')

  const handleCopyLink = async (link: string) => {
    if (!navigator?.clipboard) {
      setCopyMessage('Copy not supported.')
      return
    }
    try {
      await navigator.clipboard.writeText(link)
      setCopyMessage('Link copied.')
    } catch {
      setCopyMessage('Unable to copy link.')
    }
  }

  return (
    <Box component="main" sx={{ py: { xs: 6, md: 8 }, minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 6 }}>
          {/* <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{ width: 36, height: 2, backgroundColor: 'primary.main' }} />
            <Typography variant="caption" sx={{ letterSpacing: 1.5, fontWeight: 700 }}>
              Host Dashboard
            </Typography>
          </Stack>
          <Typography variant="h3" sx={{ fontWeight: 700, mt: 2 }}>
            Current bookings
          </Typography> */}
          <Box sx={{ borderLeft: '2px solid', borderColor: 'primary.main', pl: 3 }}>
            <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
              Overview
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
              Host Bookings
            </Typography>
          </Box>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 520 }}>
            Review all of your upcoming and past bookings with quick access to meeting information so you can reach out
            when needed.
          </Typography>
        </Box>

        {hostBookingsStatus === 'failed' && <ApiErrorAlert error={hostBookingsError} />}

        {hostBookingsStatus === 'loading' && hostBookings.length === 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        )}

        <Grid container spacing={3}>
          {hostBookings.map((booking) => {
            const tone = statusTone[booking.status] ?? { label: booking.status, color: 'text.primary' }
            return (
              <Grid sx={{ xs: 12, md: 6, lg: 4 }} key={booking.referenceId}>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 3,
                    position: 'relative',
                    background: 'rgba(255,255,255,0.8)',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -24,
                      right: -24,
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      border: '1px solid rgba(0,105,112,0.3)',
                    }}
                  />
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(0,105,112,0.1)', color: 'primary.main' }}>
                        {booking.eventType.eventName?.[0] ?? '#'}
                      </Avatar>
                      <Stack spacing={0.25}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {booking.eventType.eventName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {booking.hostUser.name}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Typography variant="caption" color={tone.color} sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                      {tone.label}
                    </Typography>
                  </Stack>
                  <Stack spacing={0.75}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {booking.attendeeName} · {booking.attendeeEmail}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Starts {formatDateTime(booking.startTime)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ends {formatDateTime(booking.endTime)}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', wordBreak: 'break-all' }}
                    >
                      Reference {booking.referenceId}
                    </Typography>
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 3 }}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => window.open(booking.meetingLink, '_blank')}
                      sx={{
                        flex: 1,
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        borderRadius: 1,
                        py: 1.25,
                      }}
                    >
                      Join meeting
                    </Button>
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => handleCopyLink(booking.meetingLink)}
                      sx={{
                        textTransform: 'uppercase',
                        letterSpacing: 0.8,
                        color: 'text.secondary',
                      }}
                    >
                      Copy link
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            )
          })}
        </Grid>

        {!hostBookings.length && hostBookingsStatus === 'idle' && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
            You haven’t had any bookings yet. Once customers start booking, their details will show up here.
          </Typography>
        )}
      </Container>

      <Snackbar
        open={Boolean(copyMessage)}
        autoHideDuration={2500}
        onClose={closeCopySnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={closeCopySnackbar}>
          {copyMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}
