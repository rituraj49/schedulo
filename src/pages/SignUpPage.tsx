import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ApiErrorAlert from '../components/ApiErrorAlert'
import { registerThunk } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const TIMEZONES = Intl.supportedValuesOf('timeZone')

export default function SignUpPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { token, user, status, error } = useAppSelector((s) => s.auth)

  useEffect(() => {
    if (token && user) {
      navigate('/dashboard')
    }
  }, [token, user, navigate])

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })
  const [validationError, setValidationError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError('')

    if (form.password.length < 8) {
      setValidationError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }

    const result = await dispatch(
      registerThunk({ name: form.name, email: form.email, password: form.password, timezone: form.timezone })
    )
    if (registerThunk.fulfilled.match(result)) {
      navigate('/dashboard')
    }
  }

  return (
    <Container maxWidth="xs">
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ mt: 8, display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600, textAlign: "center" }}>
          Create your account
        </Typography>

        {validationError && <Alert severity="error">{validationError}</Alert>}
        {status === 'failed' && <ApiErrorAlert error={error} />}

        <TextField label="Full Name" name="name" value={form.name} onChange={handleChange} required autoFocus />
        <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <TextField label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <TextField label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required />
        <TextField
          select
          label="Timezone"
          name="timezone"
          value={form.timezone}
          onChange={handleChange}
          required
        >
          {TIMEZONES.map((tz) => (
            <MenuItem key={tz} value={tz}>
              {tz}
            </MenuItem>
          ))}
        </TextField>

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? <CircularProgress size={24} /> : 'Sign Up'}
        </Button>

        <Stack direction="row" sx={{ justifyContent: "center", spacing: 1 }}>
          <Typography variant="body2">Already have an account?</Typography>
          <Typography variant="body2" component={Link} to="/login" color="primary">
            Log in
          </Typography>
        </Stack>
      </Box>
    </Container>
  )
}
