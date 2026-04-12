import { Box, Button, CircularProgress, Divider, Paper, Stack, Typography } from '@mui/material'
import { useEffect, useMemo } from 'react'
import type { DayOfWeek, Slot } from '../api/availabilities'
import ApiErrorAlert from './ApiErrorAlert'
import { fetchAvailabilitiesThunk } from '../store/availabilitySlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const DAYS: DayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

const DAY_LABEL: Record<DayOfWeek, string> = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
}

// const DAY_ORDER: Record<DayOfWeek, number> = {
//   MONDAY: 0,
//   TUESDAY: 1,
//   WEDNESDAY: 2,
//   THURSDAY: 3,
//   FRIDAY: 4,
//   SATURDAY: 5,
//   SUNDAY: 6,
// }

// const ABBREV: Record<DayOfWeek, string> = {
//   MONDAY: 'MON',
//   TUESDAY: 'TUE',
//   WEDNESDAY: 'WED',
//   THURSDAY: 'THU',
//   FRIDAY: 'FRI',
//   SATURDAY: 'SAT',
//   SUNDAY: 'SUN',
// }

// const DAY_ORDER: Record<DayOfWeek, number> = {
//   MONDAY: 0,
//   TUESDAY: 1,
//   WEDNESDAY: 2,
//   THURSDAY: 3,
//   FRIDAY: 4,
//   SATURDAY: 5,
//   SUNDAY: 6,
// }

// const ABBREV: Record<DayOfWeek, string> = {
//   MONDAY: 'MON',
//   TUESDAY: 'TUE',
//   WEDNESDAY: 'WED',
//   THURSDAY: 'THU',
//   FRIDAY: 'FRI',
//   SATURDAY: 'SAT',
//   SUNDAY: 'SUN',
// }

interface Props {
  onEdit?: () => void
}

export default function AvailabilitySummary({ onEdit }: Props) {
  const dispatch = useAppDispatch()
  const { items, status, error } = useAppSelector((s) => s.availability)

  useEffect(() => {
    if (status === 'idle' && items.length === 0) {
      dispatch(fetchAvailabilitiesThunk())
    }
  }, [dispatch, status, items.length])

  const grouped = useMemo(() => {
    const result: Partial<Record<DayOfWeek, Slot[]>> = {}
    for (const item of items) {
      if (!result[item.dayOfWeek]) result[item.dayOfWeek] = []
      result[item.dayOfWeek]!.push({
        startTime: item.startTime.slice(0, 5),
        endTime: item.endTime.slice(0, 5),
      })
    }
    return result
  }, [items])

  const hasAvailability = Object.values(grouped).some((slots) => slots?.length)

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: '1px solid rgba(185,202,203,0.6)',
        p: 2.5,
        backgroundColor: 'rgba(255,255,255,0.9)',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Availability Summary
        </Typography>
        {onEdit && (
          <Button
            size="small"
            variant="text"
            onClick={onEdit}
            disabled={status === 'loading'}
            sx={{ textTransform: 'uppercase', letterSpacing: 1 }}
          >
            Edit
          </Button>
        )}
      </Stack>

      <Divider sx={{ mb: 2, borderColor: 'rgba(185,202,203,0.5)' }} />

      {status === 'failed' && <ApiErrorAlert error={error} />}

      {status === 'loading' && items.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={20} />
        </Box>
      ) : hasAvailability ? (
        <Stack spacing={1.25}>
          {DAYS.map((day) => {
            const slots = grouped[day]
            if (!slots?.length) return null
            return (
              <Stack key={day} spacing={0.25}>
                <Typography variant="caption" sx={{ letterSpacing: 1.2, textTransform: 'uppercase', color: 'text.secondary' }}>
                  {DAY_LABEL[day]}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {slots.map((slot) => `${slot.startTime} – ${slot.endTime}`).join(', ')}
                </Typography>
              </Stack>
            )
          })}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          You haven’t shared your availability yet.
        </Typography>
      )}
    </Paper>
  )
}
