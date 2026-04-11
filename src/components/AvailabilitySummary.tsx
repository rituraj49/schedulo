import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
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
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
        p: 2,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Availability
        </Typography>
        {onEdit && (
          <Button size="small" variant="outlined" onClick={onEdit} disabled={status === 'loading'}>
            Edit availability
          </Button>
        )}
      </Stack>

      {status === 'failed' && <ApiErrorAlert error={error} />}

      {status === 'loading' && items.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={20} />
        </Box>
      ) : hasAvailability ? (
        <Stack spacing={1}>
          {DAYS.map((day) => {
            const slots = grouped[day]
            if (!slots?.length) return null
            return (
              <Stack key={day} spacing={0.25}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {DAY_LABEL[day]}
                </Typography>
                <Typography variant="body2" color="text.secondary">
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
    </Box>
  )
}
