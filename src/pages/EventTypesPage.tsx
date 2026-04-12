import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import ApiErrorAlert from '../components/ApiErrorAlert'
import AvailabilityEditor from '../components/AvailabilityEditor'
import AvailabilitySummary from '../components/AvailabilitySummary'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded'
import BoltIcon from '@mui/icons-material/Bolt'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import {
  createEventTypesThunk,
  fetchEventTypesThunk,
  resetSaveStatus,
} from '../store/eventTypeSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const DEFAULT_FORM = { eventName: '', durationMinutes: '' }
const MIN_DURATION = 15
const PRESET_DURATIONS = [15, 30, 60]

export default function EventTypesPage() {
  const dispatch = useAppDispatch()
  const { items, status, saveStatus, error } = useAppSelector((s) => s.eventType)
  const username = useAppSelector((s) => s.auth.user?.hostProfile?.username ?? '')

  const [form, setForm] = useState(DEFAULT_FORM)
  const [formError, setFormError] = useState('')

  const isCreating = saveStatus === 'loading'
  const isBusy = status === 'loading'
  const [availabilityDialogOpen, setAvailabilityDialogOpen] = useState(false)

  useEffect(() => {
    if (username) {
      dispatch(fetchEventTypesThunk(username))
    }
  }, [dispatch, username])

  useEffect(() => {
    if (saveStatus === 'success') {
      setForm(DEFAULT_FORM)
    }
  }, [saveStatus])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleDurationPreset = (minutes: number) => {
    setForm((prev) => ({ ...prev, durationMinutes: minutes.toString() }))
  }

  const handleClearDuration = () => {
    setForm((prev) => ({ ...prev, durationMinutes: '' }))
  }

  const scrollToForm = () => {
    if (typeof window === 'undefined') {
      return
    }
    document.getElementById('event-types-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const durationNumber = useMemo(
    () => Number(form.durationMinutes),
    [form.durationMinutes],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!form.eventName.trim()) {
      setFormError('Event name is required.')
      return
    }
    if (!durationNumber || durationNumber < MIN_DURATION || durationNumber % MIN_DURATION !== 0) {
      setFormError('Duration must be at least 15 minutes and in 15-minute increments.')
      return
    }

    const result = await dispatch(createEventTypesThunk({
      eventName: form.eventName.trim(),
      durationMinutes: durationNumber,
    }))

    if (createEventTypesThunk.fulfilled.match(result) && username) {
      dispatch(fetchEventTypesThunk(username))
    }
  }

  const [copySnackbar, setCopySnackbar] = useState('')

  const origin = useMemo(
    () => (typeof window !== 'undefined' ? window.location.origin : ''),
    [],
  )

  const handleSnackbarClose = () => dispatch(resetSaveStatus())

  const closeCopySnackbar = () => setCopySnackbar('')

  const handleCopyLink = async (link: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      setCopySnackbar('Copy not supported on this browser.')
      return
    }
    try {
      await navigator.clipboard.writeText(link)
      setCopySnackbar('Link copied to clipboard.')
    } catch {
      setCopySnackbar('Unable to copy link.')
    }
  }

  const openAvailabilityDialog = () => setAvailabilityDialogOpen(true)
  const closeAvailabilityDialog = () => setAvailabilityDialogOpen(false)

  return (
    <>
      <Box component="main" sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: 'minmax(0, 3fr) minmax(280px, 360px)',
              },
              gap: 4,
              alignItems: 'start',
            }}
          >
            <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  gap: 3,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ borderLeft: '2px solid', borderColor: 'primary.main', pl: 3 }}>
                  <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
                    Overview
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                    Event Types
                  </Typography>
                </Box>
                {/* <Box
                  sx={{
                    px: 3,
                    py: 1,
                    borderRadius: 2,
                    backgroundColor: 'background.paper',
                    boxShadow: '0 12px 40px rgba(25,28,29,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: 'primary.main',
                      boxShadow: '0 0 12px rgba(0,105,112,0.6)',
                    }}
                  />
                  <Typography variant="caption" sx={{ letterSpacing: 0.6 }}>
                    Sync Active
                  </Typography>
                </Box> */}
              </Box>
              {status === 'failed' && <ApiErrorAlert error={error} />}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* <Stack direction="row" alignItems="center" spacing={2}>
                  <Typography variant="caption" sx={{ letterSpacing: 2, color: 'text.secondary' }}>
                    Active Event Templates
                  </Typography>
                  <Box sx={{ flex: 1, height: 1, backgroundColor: 'rgba(185,202,203,0.45)' }} />
                </Stack> */}
                {isBusy && items.length === 0 ? (
                  <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Box
                    component="section"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(2, minmax(0, 1fr))',
                        lg: 'repeat(auto-fit, minmax(260px, 1fr))',
                      },
                      gap: 1.5,
                    }}
                  >
                    {items.map((et) => {
                      const fullLink = origin
                        ? new URL(et.eventLink, origin).toString()
                        : et.eventLink
                      return (
                        <Paper
                          key={et.id}
                          sx={{
                            position: 'relative',
                            background: 'rgba(255,255,255,0.65)',
                            backdropFilter: 'blur(18px)',
                            borderRadius: '0.75rem',
                            py: 3,
                            px: 3,
                            boxShadow: '0 12px 40px rgba(25,28,29,0.06)',
                          }}
                        >
                          {/* <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
                            <Box sx={{ width: 6, height: 6, bgcolor: '#7212ff' }} />
                          </Box> */}
                          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                            <Avatar
                              sx={{
                                width: 36,
                                height: 36,
                                bgcolor: 'rgba(0,105,112,0.15)',
                                color: 'primary.main',
                              }}
                            >
                              <AccessTimeOutlinedIcon fontSize="small" />
                            </Avatar>
                            <Chip
                              label={`${et.durationMinutes} min`}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                letterSpacing: 0.4,
                                textTransform: 'uppercase',
                                bgcolor: '#7df4ff',
                                color: '#002022',
                              }}
                            />
                          </Stack>
                          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, textTransform: 'capitalize' }}>
                            {et.eventName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Event type duration is {et.durationMinutes} minutes.
                          </Typography>
                          <Box
                            sx={{
                              borderTop: '1px solid rgba(185,202,203,0.2)',
                              pt: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 1,
                            }}
                          >
                            <Typography variant="caption" sx={{
                              letterSpacing: 1, flex: '1 1 0%',
                              wordBreak: 'break-all'
                            }}>
                              ID: &nbsp;{et.id}
                            </Typography>
                            <Tooltip title={fullLink} arrow>
                              <IconButton
                                size="small"
                                // variant="text"
                                onClick={() => handleCopyLink(fullLink)}
                                sx={{ textTransform: 'uppercase', letterSpacing: 0.2 }}
                              >
                                <InsertLinkIcon fontSize="small" />
                              </IconButton>
                              {/* <Button
                                size="small"
                                variant="text"
                                onClick={() => handleCopyLink(fullLink)}
                                endIcon={<InsertLinkIcon fontSize="small" />}
                                sx={{ textTransform: 'uppercase', letterSpacing: 0.2 }}
                              >

                              </Button> */}
                            </Tooltip>
                          </Box>
                        </Paper>
                      )
                    })}
                    <Paper
                      key="add-event-type"
                      onClick={scrollToForm}
                      sx={{
                        cursor: 'pointer',
                        border: '1px dashed rgba(185,202,203,0.35)',
                        backgroundColor: 'rgba(255,255,255,0.35)',
                        borderRadius: '0.75rem',
                        minHeight: 180,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        textTransform: 'uppercase',
                        letterSpacing: 0.8,
                        color: 'text.secondary',
                      }}
                    >
                      <AddCircleOutlineRoundedIcon sx={{ fontSize: 32, color: 'text.disabled' }} />
                      <Typography variant="button" sx={{ fontSize: 11, color: 'text.disabled' }}>
                        Create Event Type
                      </Typography>
                    </Paper>
                  </Box>
                )}
                {items.length === 0 && !isBusy && (
                  <Typography variant="body2" color="text.secondary">
                    You don’t have any active protocols yet. Use the form below to deploy the first one.
                  </Typography>
                )}
              </Box>
              <Paper
                id="event-types-form"
                component="section"
                sx={{
                  backgroundColor: 'rgba(255,255,255,0.65)',
                  borderRadius: '0.75rem',
                  border: '1px solid rgba(185,202,203,0.35)',
                  boxShadow: '0 20px 50px rgba(25,28,29,0.08)',
                  backdropFilter: 'blur(20px)',
                  p: { xs: 2, md: 2.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.25,
                }}
              >
                <Typography variant="overline" sx={{ letterSpacing: 1.5 }}>
                  Event Type
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Create a new event type
                </Typography>
                {formError && <Alert severity="error">{formError}</Alert>}
                <Box
                  component="form"
                  onSubmit={handleSubmit}
                  sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 2,
                      flexWrap: 'wrap',
                      alignItems: 'flex-start',
                    }}
                  >
                    <TextField
                      fullWidth
                      label="Event Type name"
                      name="eventName"
                      value={form.eventName}
                      onChange={handleChange}
                      required
                      variant="standard"
                      InputLabelProps={{ shrink: Boolean(form.eventName) }}
                      sx={{ flex: 1, minWidth: 240 }}
                    />
                    <TextField
                      label="Duration (min)"
                      name="durationMinutes"
                      type="number"
                      value={form.durationMinutes}
                      onChange={handleChange}
                      required
                      variant="standard"
                      slotProps={{
                        inputLabel: {
                          shrink: Boolean(form.durationMinutes)
                        },
                        htmlInput: {
                          step: MIN_DURATION,
                          min: MIN_DURATION,
                        }
                      }}
                      sx={{ width: 200, ml: 0 }}
                    />
                    {/* <TextField
                      label="Routing protocol"
                      value="Round Robin Distribution"
                      variant="standard"
                      InputProps={{ readOnly: true }}
                      sx={{ width: { xs: '100%', sm: 220 } }}
                    /> */}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                    <Box>
                      {PRESET_DURATIONS.map((minutes) => (
                        <Button
                          key={minutes}
                          size="small"
                          variant={durationNumber === minutes ? 'contained' : 'text'}
                          onClick={() => handleDurationPreset(minutes)}
                          sx={{
                            borderRadius: 1,
                            letterSpacing: 0.35,
                            px: 2.25,
                            py: 0.5,
                            minWidth: 56,
                          }}
                        >
                          {minutes}
                        </Button>
                      ))}
                      <Button
                        size="small"
                        variant={form.durationMinutes ? 'outlined' : 'contained'}
                        onClick={handleClearDuration}
                        sx={{
                          borderRadius: 1,
                          letterSpacing: 0.35,
                          px: 2.25,
                          py: 0.5,
                          minWidth: 56,
                        }}
                      >
                        Custom
                      </Button>
                    </Box>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isCreating}
                      startIcon={isCreating ? <CircularProgress size={16} color="inherit" /> : <BoltIcon />}
                      sx={{
                        justifyContent: "flex-end",
                        minWidth: 200,
                        height: 42,
                      }}
                    >
                      {isCreating ? 'Creating…' : 'Submit Event Type'}
                    </Button>
                  </Box>
                  {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', border: '2px solid red' }}>
                  </Box> */}
                </Box>
              </Paper>
            </Box>
            <Stack
              component="aside"
              spacing={3}
              sx={{
                mr: 0,
                width: '100%',
                maxWidth: 360,
                ml: { lg: 'auto' },
                alignSelf: 'flex-start',
              }}
            >
              <Paper
                sx={{
                  position: 'relative',
                  borderRadius: '1.2rem',
                  overflow: 'hidden',
                  background: 'linear-gradient(180deg, #021023, #040b15)',
                  color: '#f8fafc',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: -40,
                    right: -40,
                    width: 160,
                    height: 160,
                    bgcolor: '#00f0ff',
                    opacity: 0.2,
                    filter: 'blur(60px)',
                  }}
                />
                <Box sx={{ position: 'relative', p: 4 }}>
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#00f0ff' }}>
                      <AccessTimeOutlinedIcon />
                    </Avatar>
                    <Stack spacing={0.5}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Availability Summary
                      </Typography>
                      <Typography variant="caption" sx={{ letterSpacing: 1 }}>
                        Operations window
                      </Typography>
                    </Stack>
                  </Stack>
                  <Box
                    sx={{
                      '& > div': {
                        border: 'none',
                        backgroundColor: 'transparent',
                        px: 0,
                        pt: 0,
                        color: '#c9ecff',
                      },
                      '& .MuiTypography-caption': {
                        color: '#a9d5ff',
                      },
                      '& .MuiTypography-subtitle1': {
                        color: '#f8fafc',
                      },
                    }}
                  >
                    <AvailabilitySummary onEdit={openAvailabilityDialog} />
                  </Box>
                </Box>
              </Paper>
              {/* <Paper
                sx={{
                  background: 'rgba(255,255,255,0.8)',
                  borderRadius: '1.1rem',
                  border: '1px solid rgba(185,202,203,0.4)',
                  boxShadow: '0 15px 30px rgba(17, 24, 39, 0.15)',
                  p: 3,
                }}
              >
                <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
                  Network Nodes
                </Typography>
                <Stack direction="column" spacing={3} sx={{ mt: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuACG6irdILGidBL7BWNXE4lNuN7yB8U7MNlPVj-jMPn0dFVALHL5AbY6xmZFpIcKWRi_J-MJ4zXmtzjVNYDId6xgO4Ywadc3rJ5HfofRkKeSmOMzt878QF0TQeHyfn6-sHeMRydzPJ6fpJf-BwrOvrmpjmDOU6z2NpnCQWTGlNDWNQXkstV7LtHQa9tRpCwzUcld8gnpqyEhxwnmsKuvPpag810l-ucVzzBp8VAW7_mydSGxktx0a0doG6mUki7jw304-caDE3ABXR_"
                      sx={{ width: 48, height: 48, border: '2px solid #006970', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Dr. Elena Vance
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Lead Architect
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1 }} />
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: '#00f0ff',
                        boxShadow: '0 0 12px rgba(0,240,255,0.6)',
                      }}
                    />
                  </Stack>
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ opacity: 0.5 }}>
                    <Avatar
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBb4yqK42aj5ZKr3kXXragjx83QhBY-eONJ6GyPLoZoL1mjCl6jBNXmQ56bj7mGLBCcxZmbuUCsYooNqFvhOrDKa5ArYsWL0wC3Px_dyOnjyacI7drbbiQS1vAn71Vh9fc1XQn1hvoMBBXmOSDzOtbUBbIp47ak6o48tpKXRuUgQZKBIBmysqYU7KEqqLGDKK2uqNQvDmkS-V_yhDmSuKenTaz5fI9L6YFl2Is64IyHg4SUTsFd5FK7xF415pkImikodoY-ZcwNRIO9"
                      sx={{ width: 48, height: 48, border: '2px solid rgba(185,202,203,0.35)' }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Marcus Thorne
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Systems Analyst
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1 }} />
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'rgba(0,0,0,0.3)' }} />
                  </Stack>
                </Stack>
              </Paper> */}
              {/* <Box
                component="img"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7zYpTFMg3hXP2jzay-lRWQXtEKB3rMAmS9wKyInzESjepT6BuISMqZC3WxLf04a7fwFTNqbhOkIMlJCd9zoc7-y-sijeHVFCc8d-k1GzNIv-n_yyNPNhimH0t6p8eE33COzVmOu-8QUaHh9ad846vZm6CNElwHTbGSgUfUomJ7MOppFtSn3DI4EAag0h6nwBOf0zYiCeddHhxLUi6_sP2A9fZ0CaHLKATeW0fGSaDwp0dTHRZNLTA4KlmUl7QWc9afr_NQUUSl3m3"
                alt="Abstract architectural rendering of a luminous laboratory"
                sx={{
                  width: '100%',
                  borderRadius: '1.25rem',
                  height: 240,
                  objectFit: 'cover',
                  boxShadow: '0 30px 60px rgba(0,0,0,0.25)',
                  transition: 'transform 0.8s ease',
                  '&:hover': { transform: 'scale(1.03)' },
                }}
              /> */}
            </Stack>
          </Box>
        </Container>
      </Box >

      <Snackbar
        open={saveStatus === 'success'}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={handleSnackbarClose}>
          Event type created.
        </Alert>
      </Snackbar>

      <Snackbar
        open={saveStatus === 'failed'}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <span>
          <ApiErrorAlert error={error ?? 'Failed to save event type.'} />
        </span>
      </Snackbar>

      <Snackbar
        open={Boolean(copySnackbar)}
        autoHideDuration={2500}
        onClose={closeCopySnackbar}
        message={copySnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={closeCopySnackbar}>
          {copySnackbar}
        </Alert>
      </Snackbar>

      <Dialog open={availabilityDialogOpen} onClose={closeAvailabilityDialog} fullWidth maxWidth="lg">
        <DialogTitle>Edit availability</DialogTitle>
        <DialogContent dividers>
          <AvailabilityEditor
            title="Edit availability"
            description="Adjust the times you accept bookings for all event types."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAvailabilityDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
