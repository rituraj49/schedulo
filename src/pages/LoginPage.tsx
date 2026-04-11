import {
  Box,
  Button,
  CircularProgress,
  Container,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ApiErrorAlert from '../components/ApiErrorAlert'
import { loginThunk } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { token, user, status, error } = useAppSelector((s) => s.auth)

  useEffect(() => {
    if (token && user) {
      navigate('/dashboard')
    }
  }, [token, user, navigate])

  const [form, setForm] = useState({ email: '', password: '' })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await dispatch(loginThunk(form))
    if (loginThunk.fulfilled.match(result)) {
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
        <Button onClick={() => console.log({ token, user })}>tokenUser</Button>
        <Typography variant="h5" sx={{ fontWeight: 600, textAlign: "center" }}>
          Welcome back
        </Typography>

        {status === 'failed' && <ApiErrorAlert error={error} />}

        <TextField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
          autoFocus
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? <CircularProgress size={24} /> : 'Log In'}
        </Button>

        <Stack direction="row" sx={{ justifyContent: "center", spacing: 1 }}>
          <Typography variant="body2">Don't have an account?</Typography>
          <Typography variant="body2" component={Link} to="/signup" color="primary">
            Sign up
          </Typography>
        </Stack>
      </Box>
    </Container>
  )
}
