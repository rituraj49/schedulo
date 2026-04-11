import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { fetchMeThunk } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { Box, CircularProgress } from '@mui/material'

export default function ProtectedRoute() {
  const dispatch = useAppDispatch()
  const { token, user, status } = useAppSelector((s) => s.auth)

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchMeThunk())
    }
  }, [token, user, dispatch])

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (token && !user && status === 'loading') {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    )
  }

  return <Outlet />
}
