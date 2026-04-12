import type { MouseEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AvailabilityEditor from '../components/AvailabilityEditor'
import type { AvailabilityEditorHandle } from '../components/AvailabilityEditor'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { updateTimezoneThunk } from '../store/authSlice'
import NightsStayIcon from '@mui/icons-material/NightsStay'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

const TIMEZONES = Intl.supportedValuesOf('timeZone')

export default function AvailabilityPage() {
  const dispatch = useAppDispatch()
  const availabilityItems = useAppSelector((s) => s.availability.items)
  const hostTimezone = useAppSelector((s) => s.auth.user?.hostProfile?.timezone ?? 'UTC+00:00')
  const editorRef = useRef<AvailabilityEditorHandle>(null)
  const weekendsActiveInitially = useMemo(
    () =>
      availabilityItems.some(
        (item) => item.dayOfWeek === 'SATURDAY' || item.dayOfWeek === 'SUNDAY',
      ),
    [availabilityItems],
  )
  const [weekendMode, setWeekendMode] = useState(weekendsActiveInitially)
  const userToggledWeekend = useRef(false)
  const [timezoneAnchor, setTimezoneAnchor] = useState<null | HTMLElement>(null)
  const [isUpdatingTimezone, setIsUpdatingTimezone] = useState(false)

  useEffect(() => {
    if (!userToggledWeekend.current) {
      setWeekendMode(weekendsActiveInitially)
    }
  }, [weekendsActiveInitially])

  const toggleWeekendMode = () => {
    const next = !weekendMode
    editorRef.current?.setWeekendEnabled(next)
    setWeekendMode(next)
    userToggledWeekend.current = true
  }

  const handleTimezoneClick = (event: React.MouseEvent<HTMLElement>) => {
    setTimezoneAnchor(event.currentTarget)
  }

  const handleTimezoneClose = () => setTimezoneAnchor(null)

  const handleTimezoneSelect = async (timezone: string) => {
    setIsUpdatingTimezone(true)
    await dispatch(updateTimezoneThunk({ timezone }))
    setIsUpdatingTimezone(false)
    handleTimezoneClose()
  }

  const totalMinutes = useMemo(() => {
    return availabilityItems.reduce((sum, item) => {
      const [startHour, startMinute] = item.startTime.split(':').map(Number)
      const [endHour, endMinute] = item.endTime.split(':').map(Number)
      const start = startHour * 60 + startMinute
      const end = endHour * 60 + endMinute
      return sum + Math.max(0, end - start)
    }, 0)
  }, [availabilityItems])

  const capacityHours = totalMinutes / 60
  const capacityDisplay = Number.isInteger(capacityHours)
    ? `${capacityHours.toFixed(0)}h`
    : `${capacityHours.toFixed(1)}h`

  return (
    <Box component="main" sx={{ height: '100vh', backgroundColor: '#f8f9fa', py: { xs: 3, md: 4 } }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems="flex-end"
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: { xs: 3, md: 4 } }}
        >
          <Box sx={{ borderLeft: '2px solid', borderColor: 'primary.main', pl: 3 }}>
            <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
              Overview
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
              Availability Management
            </Typography>
          </Box>
          <Stack direction="row" spacing={2}>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 2,
                minWidth: 150,
                boxShadow: '0 12px 40px rgba(25,28,29,0.05)',
              }}
            >
              <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
                Capacity
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {capacityDisplay}{' '}
                <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
                  /wk
                </Typography>
              </Typography>
              <Box
                sx={{
                  height: 4,
                  width: '100%',
                  mt: 1.5,
                  borderRadius: 1,
                  backgroundColor: 'rgba(0,0,0,0.04)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: Math.min(100, (capacityHours / 60) * 100) + '%',
                    backgroundColor: 'primary.light',
                  }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: 'primary.main', letterSpacing: 1 }}>
                LIVE
              </Typography>
            </Paper>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 2,
                minWidth: 150,
                boxShadow: '0 12px 40px rgba(25,28,29,0.05)',
              }}
            >
              <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
                Efficiency
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                94%
              </Typography>
              <Typography variant="caption" sx={{ color: 'primary.main', letterSpacing: 1 }}>
                +2.4%
              </Typography>
            </Paper>
          </Stack>
        </Stack>

        <Box
          component="section"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
            gap: 4,
            alignItems: 'stretch',
          }}
        >
          <Box>
            <AvailabilityEditor ref={editorRef} />
          </Box>
          <Stack spacing={2} sx={{ height: '100%' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Paper
                sx={{
                  background: weekendMode ? 'linear-gradient(180deg, #ffd7f5, #a900a9)' : 'rgba(230,230,250,0.6)',
                  color: weekendMode ? '#23005b' : 'text.secondary',
                  p: 3,
                  borderRadius: 2,
                  boxShadow: '0 20px 60px rgba(168, 17, 144, 0.25)',
                  flex: 1,
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <NightsStayIcon />
                  <Typography variant="caption" sx={{ letterSpacing: 1.5 }}>
                    Protocol Extension
                  </Typography>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Weekend Mode
                </Typography>
                <Typography variant="body2" sx={{ color: '#35004d', mb: 2 }}>
                  Enable limited availability during non-standard operational cycles for urgent technical consultation.
                </Typography>
                <Button
                  variant="contained"
                  onClick={toggleWeekendMode}
                  sx={{
                    width: '100%',
                    backgroundColor: weekendMode ? '#220042' : 'rgba(0,0,0,0.25)',
                    color: '#fff',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  {weekendMode ? 'Disable Weekends' : 'Enable Weekends'}
                </Button>
              </Paper>
              <Paper
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  border: '1px solid rgba(185,202,203,0.5)',
                  flex: 1,
                }}
              >
                <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary', mb: 1 }}>
                  Configuration Meta
                </Typography>
                <Stack spacing={1.5}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Time Zone
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'primary.main' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {hostTimezone || 'UTC-00:00'}
                      </Typography>
                      <IconButton size="small" onClick={handleTimezoneClick} disabled={isUpdatingTimezone}>
                        <EditOutlinedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>
                  </Stack>
                  {/* <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Calendar Sync
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        textTransform: 'uppercase',
                        letterSpacing: 1.5,
                        color: 'primary.main',
                        bgcolor: 'primary.light',
                        px: 1,
                        borderRadius: 1,
                      }}
                    >
                      Active
                    </Typography>
                  </Stack> 
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Lead Time
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      4.0 Hours
                    </Typography>
                  </Stack>*/}
                </Stack>
                {/* <Box sx={{ borderTop: '1px solid rgba(185,202,203,0.4)', mt: 3, pt: 3 }}>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 1,
                        backgroundColor: 'secondary.main',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ShareOutlinedIcon />
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                        External Access
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        luminous.io/tech-lab/avail
                      </Typography>
                    </Box>
                  </Stack>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: 'text.primary',
                      borderColor: 'rgba(185,202,203,0.6)',
                    }}
                  >
                    Copy public URL
                  </Button>
                </Box> */}
              </Paper>
            </Box>
            <Paper
              sx={{
                p: 2.5,
                borderRadius: 2,
                border: '1px solid rgba(0,0,0,0.05)',
                backgroundColor: '#e6f2f3',
              }}
            >
              <Stack direction="row" alignItems="flex-start" spacing={1}>
                <InfoOutlinedIcon color="primary" />
                <Typography variant="caption" sx={{ color: '#08454a' }}>
                  Manage your availability for scheduling. Only open time slots will be shown to invitees
                </Typography>
              </Stack>
            </Paper>
          </Stack>
        </Box>
        <Menu
          anchorEl={timezoneAnchor}
          open={Boolean(timezoneAnchor)}
          onClose={handleTimezoneClose}
        >
          {TIMEZONES.map((tz) => (
            <MenuItem key={tz} disabled={tz === hostTimezone} onClick={() => handleTimezoneSelect(tz)}>
              {tz}
            </MenuItem>
          ))}
        </Menu>
      </Container>
    </Box>
  )
}
