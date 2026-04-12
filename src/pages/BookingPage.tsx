import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import ApiErrorAlert from '../components/ApiErrorAlert'
import type { Slot } from '../api/slots'
import { createBookingThunk, fetchSlotsThunk, resetBookingStatus } from '../store/bookingSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const formatDate = (date: Date) => date.toISOString().split('T')[0]

const formatDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`

// const formatDateLabel = (key: string) => {
//   const date = new Date(`${key}T00:00:00`)
//   return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
// }

const formatTimeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

export default function BookingPage() {
  const { username, eventSlug } = useParams<{ username: string; eventSlug: string }>()
  const dispatch = useAppDispatch()
  const { slots, status, error, createBookingStatus, createBookingError } = useAppSelector(
    (s) => s.booking,
  )
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [formError, setFormError] = useState('')
  const groupedSlots = useMemo(() => {
    const map = new Map<string, Slot[]>()
    for (const slot of slots) {
      const d = new Date(slot.startTime)
      const key = formatDateKey(d)
      if (!map.has(key)) {
        map.set(key, [])
      }
      map.get(key)!.push(slot)
    }
    return map
  }, [slots])

  const sortedDates = useMemo(() => Array.from(groupedSlots.keys()).sort(), [groupedSlots])

  useEffect(() => {
    if (sortedDates.length === 0) {
      setSelectedDate(null)
      return
    }
    setSelectedDate((prev) => (prev && sortedDates.includes(prev) ? prev : sortedDates[0]))
  }, [sortedDates])

  useEffect(() => {
    if (!username || !eventSlug) return
    const now = new Date()
    const windowEnd = new Date(now)
    windowEnd.setDate(windowEnd.getDate() + 14)
    const startDate = formatDate(now)
    const endDate = formatDate(windowEnd)
    dispatch(
      fetchSlotsThunk({
        username,
        eventSlug,
        startDate,
        endDate,
      }),
    )
  }, [dispatch, username, eventSlug])

  useEffect(() => {
    if (!selectedDate) return
    if (!selectedSlot) return
    const key = formatDateKey(new Date(selectedSlot.startTime))
    if (key !== selectedDate) {
      setSelectedSlot(null)
    }
  }, [selectedDate, selectedSlot])

  useEffect(() => {
    return () => {
      dispatch(resetBookingStatus())
    }
  }, [dispatch])

  const slotsForDate = selectedDate ? groupedSlots.get(selectedDate) ?? [] : []

  const bookingButtonDisabled =
    createBookingStatus === 'loading' ||
    !selectedSlot ||
    !attendeeName.trim() ||
    !attendeeEmail.trim()

  const theme = useTheme()
  const isSlotsLoading = status === 'loading' && slots.length === 0

  const formatWeekdayLabel = (key: string) =>
    new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' })
  const formatMonthLabel = (key: string) =>
    new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })
  const formatDayNumber = (key: string) => new Date(`${key}T00:00:00`).getDate()
  const getSlotPeriod = (slot: Slot) => {
    const hour = new Date(slot.startTime).getHours()
    if (hour < 12) return 'Morning'
    if (hour < 17) return 'Afternoon'
    if (hour < 20) return 'Evening'
    return 'Night'
  }

  const handleBookingSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    if (!selectedSlot) {
      setFormError('Please select a slot to book.')
      return
    }
    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      setFormError('Please provide your name and email.')
      return
    }
    if (!username || !eventSlug) return

    const startTimeUtc = new Date(selectedSlot.startTime).toISOString()
    const result = await dispatch(
      createBookingThunk({
        username,
        eventSlug,
        payload: {
          startTime: startTimeUtc,
          attendeeEmail: attendeeEmail.trim(),
          attendeeName: attendeeName.trim(),
        },
      }),
    )

    if (createBookingThunk.fulfilled.match(result) && result.payload?.referenceId) {
      navigate(`/booking/confirmation/${result.payload.referenceId}`)
    }
  }

  return (
    <Box sx={{ py: { xs: 6, md: 8 }, minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 6, textAlign: { xs: 'center', md: 'left' } }}>
          <Stack direction="row" alignItems="center" justifyContent={{ xs: 'center', md: 'flex-start' }} spacing={1}>
            <Box sx={{ width: 36, height: 2, backgroundColor: 'primary.main' }} />
            <Typography variant="caption" sx={{ letterSpacing: 1.5, fontWeight: 700 }}>
              Schedule Your Visit
            </Typography>
          </Stack>
          <Typography variant="h3" sx={{ fontWeight: 700, mt: 2 }}>
            Book your session
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 520, mx: { xs: 'auto', md: 0 } }}>
            Pick a time that works for you. Select a date and time slot below to schedule a strategic planning meeting
            with our expert team.
          </Typography>
        </Box>

        {status === 'failed' && <ApiErrorAlert error={error} />}

        <Box component="form" onSubmit={handleBookingSubmit} sx={{ display: 'flex', flexDirection: 'column' }}>
          <Grid container spacing={4}>
            <Grid sx={{ xs: 12, md: 7 }}>
              <Stack spacing={3}>
                <Paper
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                    <CheckCircleRoundedIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle2" sx={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
                      Tell us who you are
                    </Typography>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Full Name"
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                      required
                      fullWidth
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                      required
                      fullWidth
                    />
                  </Stack>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <CheckCircleRoundedIcon fontSize="small" color="primary" />
                      <Typography variant="subtitle2" sx={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
                        Choose a date
                      </Typography>
                    </Stack>
                    {selectedDate && (
                      <Typography variant="caption" sx={{ letterSpacing: 1 }}>
                        {formatMonthLabel(selectedDate)} • {new Date(`${selectedDate}T00:00:00`).getFullYear()}
                      </Typography>
                    )}
                  </Stack>
                  {sortedDates.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No slots are available right now. Please check back later.
                    </Typography>
                  ) : (
                    <Divider sx={{ mb: 2 }} />
                  )}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(auto-fit, minmax(120px, 1fr))' },
                      gap: 1.5,
                      mt: 1,
                    }}
                  >
                    {sortedDates.map((date) => {
                      const slotCount = groupedSlots.get(date)?.length ?? 0
                      const isActive = selectedDate === date
                      return (
                        <Button
                          key={date}
                          onClick={() => {
                            setSelectedDate(date)
                            setSelectedSlot(null)
                          }}
                          variant={isActive ? 'contained' : 'outlined'}
                          color={isActive ? 'primary' : 'inherit'}
                          sx={{
                            borderRadius: 2,
                            minHeight: 110,
                            p: 2,
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            textAlign: 'left',
                            borderColor: isActive ? 'primary.main' : 'divider',
                          }}
                          disableElevation
                        >
                          <Typography variant="caption" color={isActive ? 'primary.main' : 'text.secondary'}>
                            {formatWeekdayLabel(date)}
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 700 }}>
                            {formatDayNumber(date)}
                          </Typography>
                          <Typography variant="caption" sx={{ letterSpacing: 0.5 }}>
                            {slotCount} slot{slotCount === 1 ? '' : 's'}
                          </Typography>
                        </Button>
                      )
                    })}
                  </Box>
                </Paper>
              </Stack>
            </Grid>
            <Grid sx={{ xs: 12, md: 5 }}>
              <Stack spacing={3}>
                <Paper
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <CheckCircleRoundedIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle2" sx={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
                      Available times
                    </Typography>
                  </Stack>
                  <Divider sx={{ width: 96, borderColor: 'primary.main', borderWidth: 2, mb: 3 }} />
                  {isSlotsLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                      <CircularProgress />
                    </Box>
                  ) : slotsForDate.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      {sortedDates.length === 0 ? 'No slots available yet.' : 'No slots available for this date.'}
                    </Typography>
                  ) : (
                    <Stack spacing={2} sx={{ maxHeight: 350, overflowY: 'auto', pr: 0.5 }}>
                      {slotsForDate.map((slot) => {
                        const slotSelected =
                          selectedSlot?.startTime === slot.startTime &&
                          selectedSlot?.endTime === slot.endTime
                        return (
                          <Box
                            key={`${slot.startTime}-${slot.endTime}`}
                            sx={{
                              border: '1px solid',
                              borderColor: slotSelected ? 'primary.main' : 'divider',
                              borderRadius: 2,
                              p: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              backgroundColor: slotSelected
                                ? alpha(theme.palette.primary.main, 0.08)
                                : theme.palette.background.paper,
                            }}
                          >
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                {formatTimeLabel(slot.startTime)} – {formatTimeLabel(slot.endTime)}
                              </Typography>
                              <Typography variant="caption" color={slotSelected ? 'primary.main' : 'text.secondary'}>
                                {getSlotPeriod(slot)}
                              </Typography>
                            </Box>
                            <Button
                              variant={slotSelected ? 'contained' : 'outlined'}
                              color={slotSelected ? 'primary' : 'inherit'}
                              sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }}
                              onClick={() => setSelectedSlot(slot)}
                            >
                              {slotSelected ? (
                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <CheckCircleRoundedIcon fontSize="small" />
                                  <span>Selected</span>
                                </Stack>
                              ) : (
                                'Select'
                              )}
                            </Button>
                          </Box>
                        )
                      })}
                    </Stack>
                  )}
                </Paper>
                <Paper
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="caption" sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                      Duration
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      30 Minutes
                    </Typography>
                  </Stack>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 3, py: 1.75 }}
                    disabled={bookingButtonDisabled}
                    startIcon={
                      createBookingStatus === 'loading' ? <CircularProgress size={16} color="inherit" /> : null
                    }
                    endIcon={<ArrowForwardIcon />}
                  >
                    {createBookingStatus === 'loading' ? 'Booking…' : 'Confirm Appointment'}
                  </Button>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                    A confirmation will be sent to your email address.
                  </Typography>
                </Paper>
              </Stack>
            </Grid>
          </Grid>
        </Box>

        {(formError || createBookingStatus === 'failed') && (
          <Stack spacing={2} sx={{ mt: 3 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            {createBookingStatus === 'failed' && <ApiErrorAlert error={createBookingError} />}
          </Stack>
        )}

        <Box sx={{ mt: 10, mb: 4 }}>
          <Divider sx={{ width: 96, borderColor: 'primary.main', borderWidth: 2, mb: 3 }} />
          <Grid container spacing={3}>
            {[
              {
                title: 'Seamless Booking',
                description: 'Our advanced scheduling system ensures immediate confirmation for all your sessions.',
              },
              {
                title: 'Personalized Experience',
                description: 'We prepare specifically for your needs as soon as you book your appointment.',
              },
              {
                title: 'Easy Rescheduling',
                description: 'Need to change your time? Our support team is available 24/7 to help adjust your plans.',
              },
            ].map((item) => (
              <Grid key={item.title} sx={{ xs: 12, md: 4 }}>
                <Typography variant="caption" color="primary" sx={{ letterSpacing: 1.5, fontWeight: 700 }}>
                  {item.title.toUpperCase()}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {item.description}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  )
}
