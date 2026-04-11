import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import type { DayOfWeek } from '../api/availabilities'
import ApiErrorAlert from './ApiErrorAlert'
import {
  fetchAvailabilitiesThunk,
  resetSaveStatus,
  updateAvailabilitiesThunk,
} from '../store/availabilitySlice'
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

interface SlotState {
  startTime: string
  endTime: string
}

interface DayState {
  enabled: boolean
  slots: SlotState[]
}

type WeekState = Record<DayOfWeek, DayState>

const DEFAULT_SLOT: SlotState = { startTime: '09:00', endTime: '17:00' }

const buildInitialWeek = (): WeekState =>
  Object.fromEntries(
    DAYS.map((d) => [d, { enabled: false, slots: [{ ...DEFAULT_SLOT }] }]),
  ) as WeekState

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

const isDiv15 = (time: string) => {
  const [, m] = time.split(':').map(Number)
  return m % 15 === 0
}

const slotError = (slot: SlotState) => {
  if (!isDiv15(slot.startTime)) {
    return 'Start time must be on a 15-minute mark (e.g. 09:00, 09:15).'
  }
  if (!isDiv15(slot.endTime)) {
    return 'End time must be on a 15-minute mark (e.g. 09:00, 09:15).'
  }
  const diff = toMinutes(slot.endTime) - toMinutes(slot.startTime)
  if (diff < 15) {
    return 'Slot must be at least 15 minutes long.'
  }
  return null
}

interface Props {
  title?: string
  description?: string
}

export default function AvailabilityEditor({
  title = 'Weekly Availability',
  description = 'Set the days and times you’re available for bookings. Times must be on 15-minute marks and each slot must be at least 15 minutes.',
}: Props) {
  const dispatch = useAppDispatch()
  const { items, status, saveStatus, error } = useAppSelector((s) => s.availability)
  const hostTimezone = useAppSelector((s) => s.auth.user?.hostProfile?.timezone ?? '')

  const [week, setWeek] = useState<WeekState>(buildInitialWeek)

  useEffect(() => {
    if (status === 'idle' && items.length === 0) {
      dispatch(fetchAvailabilitiesThunk())
    }
  }, [dispatch, status, items.length])

  useEffect(() => {
    if (items.length === 0) return
    const next = buildInitialWeek()
    const grouped: Partial<Record<DayOfWeek, SlotState[]>> = {}
    for (const item of items) {
      if (!grouped[item.dayOfWeek]) grouped[item.dayOfWeek] = []
      grouped[item.dayOfWeek]!.push({
        startTime: item.startTime.slice(0, 5),
        endTime: item.endTime.slice(0, 5),
      })
    }
    for (const day of DAYS) {
      if (grouped[day]) {
        next[day] = { enabled: true, slots: grouped[day]! }
      }
    }
    setWeek(next)
  }, [items])

  const toggleDay = (day: DayOfWeek) => {
    setWeek((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }))
  }

  const addSlot = (day: DayOfWeek) => {
    setWeek((prev) => ({
      ...prev,
      [day]: { ...prev[day], slots: [...prev[day].slots, { ...DEFAULT_SLOT }] },
    }))
  }

  const removeSlot = (day: DayOfWeek, idx: number) => {
    setWeek((prev) => ({
      ...prev,
      [day]: { ...prev[day], slots: prev[day].slots.filter((_, i) => i !== idx) },
    }))
  }

  const updateSlotTime = (
    day: DayOfWeek,
    idx: number,
    field: 'startTime' | 'endTime',
    value: string,
  ) => {
    setWeek((prev) => {
      const slots = prev[day].slots.map((s, i) =>
        i === idx ? { ...s, [field]: value } : s,
      )
      return { ...prev, [day]: { ...prev[day], slots } }
    })
  }

  const validationErrors: Partial<Record<DayOfWeek, (string | null)[]>> = {}
  let hasError = false
  for (const day of DAYS) {
    if (!week[day].enabled) continue
    const errs = week[day].slots.map(slotError)
    validationErrors[day] = errs
    if (errs.some(Boolean)) hasError = true
  }

  const handleSave = () => {
    if (hasError) return
    const payload = DAYS.filter((d) => week[d].enabled).map((d) => ({
      dayOfWeek: d,
      slots: week[d].slots.map((s) => ({
        startTime: s.startTime,
        endTime: s.endTime,
      })),
      timezone: hostTimezone,
    }))
    dispatch(updateAvailabilitiesThunk(payload))
  }

  const handleSnackbarClose = () => dispatch(resetSaveStatus())

  if (status === 'loading' && items.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 680 }}>
      <Typography variant="h5" sx={{ fontWeight: 600 }} gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        {description}
      </Typography>

      {status === 'failed' && <ApiErrorAlert error={error} />}

      <Stack
        spacing={0}
        divider={<Divider />}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
      >
        {DAYS.map((day) => {
          const d = week[day]
          const dayErrors = validationErrors[day] ?? []
          return (
            <Box
              key={day}
              sx={{ px: 2, py: 1.5, bgcolor: d.enabled ? 'background.paper' : 'action.hover' }}
            >
              <Stack direction="row" alignItems="flex-start" spacing={1}>
                <Stack direction="row" alignItems="center" sx={{ width: 140, flexShrink: 0, pt: 0.5 }}>
                  <Switch checked={d.enabled} onChange={() => toggleDay(day)} size="small" />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 500, color: d.enabled ? 'text.primary' : 'text.disabled' }}
                  >
                    {DAY_LABEL[day]}
                  </Typography>
                </Stack>

                {d.enabled ? (
                  <Stack spacing={1} flexGrow={1}>
                    {d.slots.map((slot, idx) => (
                      <Box key={idx}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <TextField
                            type="time"
                            size="small"
                            value={slot.startTime}
                            onChange={(e) => updateSlotTime(day, idx, 'startTime', e.target.value)}
                            inputProps={{ step: 900 }}
                            error={!!dayErrors[idx]}
                            sx={{ width: 130 }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            to
                          </Typography>
                          <TextField
                            type="time"
                            size="small"
                            value={slot.endTime}
                            onChange={(e) => updateSlotTime(day, idx, 'endTime', e.target.value)}
                            inputProps={{ step: 900 }}
                            error={!!dayErrors[idx]}
                            sx={{ width: 130 }}
                          />
                          <Tooltip title="Remove slot">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => removeSlot(day, idx)}
                                disabled={d.slots.length === 1}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                        {dayErrors[idx] && (
                          <Typography variant="caption" color="error" sx={{ pl: 0.5 }}>
                            {dayErrors[idx]}
                          </Typography>
                        )}
                      </Box>
                    ))}

                    <Box>
                      <Button
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => addSlot(day)}
                        sx={{ mt: 0.5 }}
                      >
                        Add slot
                      </Button>
                    </Box>
                  </Stack>
                ) : (
                  <Typography variant="body2" sx={{ color: 'text.disabled', pt: 0.75 }}>
                    Unavailable
                  </Typography>
                )}
              </Stack>
            </Box>
          )
        })}
      </Stack>

      <Box mt={3}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saveStatus === 'loading' || hasError}
          startIcon={saveStatus === 'loading' ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {saveStatus === 'loading' ? 'Saving…' : 'Save Availability'}
        </Button>
      </Box>

      <Snackbar
        open={saveStatus === 'success'}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={handleSnackbarClose}>
          Availability saved successfully.
        </Alert>
      </Snackbar>

      <Snackbar
        open={saveStatus === 'failed'}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <span>
          <ApiErrorAlert error={error ?? 'Failed to save availability.'} />
        </span>
      </Snackbar>
    </Box>
  )
}
