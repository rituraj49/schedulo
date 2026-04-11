import { useEffect } from 'react'
import { Box, CircularProgress, Link, Stack, Typography } from '@mui/material'
import { useParams } from 'react-router-dom'
import ApiErrorAlert from '../components/ApiErrorAlert'
import { fetchBookingByReferenceThunk, resetBookingDetails } from '../store/bookingSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const formatDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString() : '—'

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
      <Box sx={{ maxWidth: 640, mx: 'auto', py: 6 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Missing confirmation reference
        </Typography>
        <Typography variant="body2" color="text.secondary">
          We couldn’t find a booking reference in the URL.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', py: 6 }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
        Booking confirmed
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Thank you for scheduling. Here are your booking details.
      </Typography>

      {bookingDetailsStatus === 'loading' && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress />
        </Box>
      )}

      {bookingDetailsStatus === 'failed' && <ApiErrorAlert error={bookingDetailsError} />}

      {bookingDetails && (
        <Stack spacing={1} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Reference ID
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {bookingDetails.referenceId}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Event type
          </Typography>
          <Typography variant="body1">
            {bookingDetails.eventType.eventName}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Host
          </Typography>
          <Typography variant="body1">
            {bookingDetails.hostUser.name}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Attendee
          </Typography>
          <Typography variant="body1">
            {bookingDetails.attendeeName} ({bookingDetails.attendeeEmail})
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Starts
          </Typography>
          <Typography variant="body1">{formatDateTime(bookingDetails.startTime)}</Typography>

          <Typography variant="body2" color="text.secondary">
            Ends
          </Typography>
          <Typography variant="body1">{formatDateTime(bookingDetails.endTime)}</Typography>

          <Typography variant="body2" color="text.secondary">
            Meeting link
          </Typography>
          <Link href={bookingDetails.meetingLink} target="_blank" rel="noreferrer">
            {bookingDetails.meetingLink}
          </Link>
        </Stack>
      )}
    </Box>
  )
}
