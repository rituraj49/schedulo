import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import ApiErrorAlert from '../components/ApiErrorAlert'
import type { Slot } from '../api/slots'
import { createBookingThunk, fetchSlotsThunk, resetBookingStatus } from '../store/bookingSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const formatDate = (date: Date) => date.toISOString().split('T')[0]

const formatDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`

const formatDateLabel = (key: string) => {
  const date = new Date(`${key}T00:00:00`)
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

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
    <Box sx={{ maxWidth: 680, mx: 'auto', py: 6 }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
        Book {eventSlug}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Please pick an available slot to continue with your booking.
      </Typography>

      {sortedDates.length > 0 && (
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 3 }}>
          {sortedDates.map((date) => (
            <Button
              key={date}
              size="small"
              variant={date === selectedDate ? 'contained' : 'outlined'}
              onClick={() => {
                setSelectedDate(date)
                setSelectedSlot(null)
              }}
            >
              {formatDateLabel(date)}
            </Button>
          ))}
        </Stack>
      )}

      {status === 'loading' && slots.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : null}

      {status === 'failed' && <ApiErrorAlert error={error} />}

      <List
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper',
        }}
      >
        {sortedDates.length === 0 ? (
          <ListItem>
            <ListItemText primary="No slots are available right now. Please check back later." />
          </ListItem>
        ) : slotsForDate.length === 0 ? (
          <ListItem>
            <ListItemText primary="No slots are available for this day." />
          </ListItem>
        ) : (
          slotsForDate.map((slot) => {
            const isCurrentSlotSelected =
              selectedSlot?.startTime === slot.startTime &&
              selectedSlot?.endTime === slot.endTime

            return (
              <ListItem
                key={`${slot.startTime}-${slot.endTime}`}
                divider
              >
                <ListItemButton selected={isCurrentSlotSelected}>
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography variant="body1">
                          {formatTimeLabel(slot.startTime)} – {formatTimeLabel(slot.endTime)}
                        </Typography>
                        <Button
                          size="small"
                          variant={isCurrentSlotSelected ? 'contained' : 'outlined'}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          {isCurrentSlotSelected ? 'Selected' : 'Select'}
                        </Button>
                      </Stack>
                    }
                  />
                </ListItemButton>
              </ListItem>
            )
          })
        )}
      </List>

      <Box component="form" onSubmit={handleBookingSubmit} sx={{ mt: 4 }}>
        <Stack spacing={2}>
          <TextField
            label="Full Name"
            value={attendeeName}
            onChange={(e) => setAttendeeName(e.target.value)}
            required
          />
          <TextField
            label="Email"
            type="email"
            value={attendeeEmail}
            onChange={(e) => setAttendeeEmail(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="contained"
            disabled={bookingButtonDisabled}
            startIcon={
              createBookingStatus === 'loading' ? <CircularProgress size={16} color="inherit" /> : null
            }
          >
            {createBookingStatus === 'loading' ? 'Booking…' : 'Confirm booking'}
          </Button>
        </Stack>
      </Box>

      {formError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {formError}
        </Alert>
      )}
      {createBookingStatus === 'failed' && <ApiErrorAlert error={createBookingError} />}

    </Box>
  )
}
