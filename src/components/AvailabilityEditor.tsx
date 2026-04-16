import AddIcon from '@mui/icons-material/Add'
import BoltIcon from '@mui/icons-material/Bolt'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import type { DayOfWeek } from '../api/availabilities'
import ApiErrorAlert from './ApiErrorAlert'
import {
  fetchAvailabilitiesThunk,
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

export interface AvailabilityEditorHandle {
  setWeekendEnabled: (enabled: boolean) => void
}

const AvailabilityEditor = forwardRef<AvailabilityEditorHandle, Props>(function AvailabilityEditor(
  {
    title,
    description = 'Set the days and times you’re available for bookings. Times must be on 15-minute marks and each slot must be at least 15 minutes.',
  },
  ref,
) {
  const dispatch = useAppDispatch()
  const { items, status, saveStatus, error } = useAppSelector((s) => s.availability)
  const hostTimezone = useAppSelector((s) => s.auth.user?.hostProfile?.timezone ?? '')

  const [week, setWeek] = useState<WeekState>(buildInitialWeek)

  useEffect(() => {
    if (status === 'idle' && items.length === 0) {
      console.log('use eff: ', status, items.length)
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

  // const handleSnackbarClose = () => dispatch(resetSaveStatus())

  const focusSlotBg = 'rgba(0,105,112,0.08)'

  const setWeekendEnabled = (enabled: boolean) => {
    setWeek((prev) => {
      const next = { ...prev }
      const weekendDays: DayOfWeek[] = ['SATURDAY', 'SUNDAY']
      for (const day of weekendDays) {
        next[day] = {
          enabled,
          slots: enabled
            ? prev[day].slots.length
              ? prev[day].slots
              : [{ ...DEFAULT_SLOT }]
            : prev[day].slots,
        }
      }
      return next
    })
  }

  useImperativeHandle(ref, () => ({
    setWeekendEnabled,
  }))

  if (status === 'loading' && items.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        {description}
      </Typography>

      {status === 'failed' && <ApiErrorAlert error={error} />}

      <Stack spacing={2}>
        {DAYS.map((day) => {
          const d = week[day]
          const dayErrors = validationErrors[day] ?? []
          const rowBg = d.enabled ? 'background.paper' : 'action.hover'
          return (
            <Box
              key={day}
              sx={{
                borderRadius: 2,
                p: { xs: 2, md: 2.5 },
                bgcolor: rowBg,
                border: d.enabled ? '1px solid rgba(0,0,0,0.08)' : '1px solid rgba(0,0,0,0.03)',
                boxShadow: d.enabled ? '0 12px 24px rgba(25,28,29,0.04)' : 'none',
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                flexWrap="wrap"
                spacing={2}
                sx={{ borderBottom: '1px solid rgba(185,202,203,0.3)', pb: 1.5, mb: d.enabled ? 1.5 : 0 }}
              >
                <Switch checked={d.enabled} onChange={() => toggleDay(day)} size="medium" />
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    color: d.enabled ? 'text.primary' : 'text.secondary',
                  }}
                >
                  {DAY_LABEL[day]}
                </Typography>
              </Stack>

              {d.enabled ? (
                <Stack spacing={1}>
                  <Box
                    sx={{
                      // display: 'flex',
                      // flexWrap: 'wrap',
                      // alignItems: 'center',
                      // gap: 1,
                      // borderLeft: '3px solid',
                      // borderColor: 'divider',
                      // pl: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 1,
                    }}
                  >
                    {d.slots.map((slot, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: { xs: 'stretch', sm: 'center' },
                          flexWrap: { xs: 'wrap', sm: 'nowrap' },
                          gap: 1,
                          p: 1,
                          borderRadius: 1,
                          bgcolor: focusSlotBg,
                        }}
                      >
                        <TextField
                          type="time"
                          size="small"
                          value={slot.startTime}
                          onChange={(e) => updateSlotTime(day, idx, 'startTime', e.target.value)}
                          inputProps={{ step: 900 }}
                          error={!!dayErrors[idx]}
                          sx={{ width: { xs: 'calc(50% - 20px)', sm: 100 }, minWidth: 0 }}
                          variant="standard"
                        />
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ alignSelf: 'center', display: { xs: 'none', sm: 'block' } }}
                        >
                          —
                        </Typography>
                        <TextField
                          type="time"
                          size="small"
                          value={slot.endTime}
                          onChange={(e) => updateSlotTime(day, idx, 'endTime', e.target.value)}
                          inputProps={{ step: 900 }}
                          error={!!dayErrors[idx]}
                          sx={{ width: { xs: 'calc(50% - 20px)', sm: 100 }, minWidth: 0 }}
                          variant="standard"
                        />
                        <Tooltip title="Remove slot">
                          <span>
                            <IconButton
                              size="small"
                              onClick={() => removeSlot(day, idx)}
                              disabled={d.slots.length === 1}
                              sx={{ ml: { xs: 'auto', sm: 0 }, alignSelf: 'center' }}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Box>
                    ))}
                  </Box>

                  {d.slots.map((_, idx) => (
                    dayErrors[idx] ? (
                      <Typography key={`${day}-error-${idx}`} variant="caption" color="error" sx={{ pl: 2 }}>
                        {dayErrors[idx]}
                      </Typography>
                    ) : null
                  ))}

                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => addSlot(day)}
                    sx={{ alignSelf: 'flex-start', textTransform: 'uppercase', letterSpacing: 1 }}
                  >
                    Add slot
                  </Button>
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.disabled', pt: 0.5 }}>
                  Unavailable for {day}
                </Typography>
              )}
            </Box>
          )
        })}
      </Stack>

      <Box mt={3} sx={{ display: 'flex', justifyContent: { xs: 'stretch', sm: 'flex-end' } }}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saveStatus === 'loading' || hasError}
          startIcon={saveStatus === 'loading' ? <CircularProgress size={16} color="inherit" /> : <BoltIcon />}
          sx={{
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            minWidth: { sm: 200 },
            width: { xs: '100%', sm: 'auto' },
            backgroundImage: 'linear-gradient(135deg, #006970 0%, #00f0ff 100%)',
            color: '#fff',
            boxShadow: '0 12px 40px rgba(0, 105, 112, 0.25)',
          }}
        >
          {saveStatus === 'loading' ? 'Saving…' : 'Synchronize Schedule'}
        </Button>
      </Box>
    </Box>
  )
})

AvailabilityEditor.displayName = 'AvailabilityEditor'

export default AvailabilityEditor
