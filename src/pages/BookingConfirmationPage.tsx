import { useEffect } from 'react'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { Box, Button, CircularProgress, Container, Divider, Grid, Link, Paper, Stack, Typography } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { useParams } from 'react-router-dom'
import ApiErrorAlert from '../components/ApiErrorAlert'
import { fetchBookingByReferenceThunk, resetBookingDetails } from '../store/bookingSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const formatDateTime = (iso?: string) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default function BookingConfirmationPage() {
  const { referenceId } = useParams<{ referenceId: string }>()
  const dispatch = useAppDispatch()
  const { bookingDetails, bookingDetailsStatus, bookingDetailsError } = useAppSelector(
    (s) => s.booking,
  )

  useEffect(() => {
    if (!referenceId) return
    dispatch(fetchBookingByReferenceThunk(referenceId))
    return () => {
      dispatch(resetBookingDetails())
    }
  }, [dispatch, referenceId])

  if (!referenceId) {
    return (
      <Box sx={{ minHeight: '70vh', py: 6 }}>
        <Container maxWidth="sm">
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Missing confirmation reference
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            We couldn’t find a booking reference in the URL.
          </Typography>
        </Container>
      </Box>
    )
  }

  const theme = useTheme()

  return (
    <Box sx={{ minHeight: '80vh', py: { xs: 6, md: 8 }, backgroundColor: 'background.default' }}>
      <Container maxWidth="md">
        <Stack spacing={1} sx={{ textAlign: { xs: 'center', md: 'left' }, mb: 4 }}>
          <Box sx={{ width: 48, height: 2, backgroundColor: 'primary.main', mx: { xs: 'auto', md: 0 } }} />
          <Typography variant="caption" sx={{ letterSpacing: 1.5, fontWeight: 700 }}>
            Booking Confirmed
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            You’re all set
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480, mx: { xs: 'auto', md: 0 } }}>
            A confirmation has been sent to both you and the host. Your meeting is scheduled and ready to go. Here are the
            details you might want to keep handy.
          </Typography>
        </Stack>

        {bookingDetailsStatus === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {bookingDetailsStatus === 'failed' && <ApiErrorAlert error={bookingDetailsError} />}

        {bookingDetails && (
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              p: { xs: 3, md: 4 },
              mb: 4,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <CheckCircleRoundedIcon sx={{ fontSize: 42, color: 'primary.main' }} />
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {bookingDetails.eventType.eventName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {bookingDetails.hostUser.name} · {bookingDetails.attendeeName}
                </Typography>
              </Box>
            </Stack>
            <Grid container spacing={3}>
              <Grid sx={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Reference ID
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, wordBreak: 'break-all' }}>
                  {bookingDetails.referenceId}
                </Typography>
              </Grid>
              <Grid sx={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Meeting link
                </Typography>
                <Link
                  href={bookingDetails.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  sx={{ display: 'block', wordBreak: 'break-all' }}
                >
                  {bookingDetails.meetingLink}
                </Link>
              </Grid>
              <Grid sx={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Starts
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {formatDateTime(bookingDetails.startTime)}
                </Typography>
              </Grid>
              <Grid sx={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Ends
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {formatDateTime(bookingDetails.endTime)}
                </Typography>
              </Grid>
              <Grid sx={{ xs: 12, sm: 4 }}>
                <Typography variant="caption" color="text.secondary">
                  Attendee
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {bookingDetails.attendeeEmail}
                </Typography>
              </Grid>
            </Grid>
            <Divider sx={{ my: 3 }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Add the meeting to your calendar or share the link with your team.
              </Typography>
              <Button
                variant="text"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{ textTransform: 'uppercase', letterSpacing: 1 }}
              >
                Add to calendar
              </Button>
            </Stack>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 120,
                height: 120,
                borderRadius: '50%',
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                transform: 'translate(-30%, -30%)',
                opacity: 0.4,
                pointerEvents: 'none',
              }}
            />
          </Paper>
        )}

        <Stack direction="row" spacing={3} flexWrap="wrap">
          {[
            {
              title: 'Confirmations',
              description: 'An email and calendar invite have been sent to you and the host.',
            },
            {
              title: 'Need help?',
              description: 'Reach out to support if you need to reschedule or cancel your session.',
            },
            {
              title: 'Bring notes',
              description: 'Jot down any questions before the meeting so you can make the most of your time.',
            },
          ].map((item) => (
            <Paper
              key={item.title}
              elevation={0}
              sx={{
                flex: '1 1 200px',
                minWidth: 220,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                p: 3,
              }}
            >
              <Typography variant="caption" color="primary" sx={{ letterSpacing: 1.5, fontWeight: 700 }}>
                {item.title.toUpperCase()}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {item.description}
              </Typography>
            </Paper>
          ))}
        </Stack>
      </Container>
    </Box>
  )
}
