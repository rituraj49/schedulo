import {
  AppBar,
  Avatar,
  Box,
  Container,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material'
import EventIcon from '@mui/icons-material/Event'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import BookOnlineIcon from '@mui/icons-material/BookOnline'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { logout } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { theme } from '../theme/theme'

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAppSelector((s) => s.auth.user)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const navItems = [
    { label: 'Event Types', path: '/dashboard/event-types', icon: <EventIcon /> },
    { label: 'Availability', path: '/dashboard/availability', icon: <CalendarMonthIcon /> },
    { label: 'Bookings', path: '/dashboard/bookings', icon: <BookOnlineIcon /> },
  ]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'background.default', border: '2px solid red' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            sx={{ flexGrow: 1, cursor: 'pointer', fontWeight: 700 }}
            onClick={() => navigate('/dashboard')}
          >
            Schedulo
          </Typography>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              {user?.name?.[0]?.toUpperCase() ?? 'U'}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem disabled>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.hostProfile?.timezone}
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={handleLogout}>Log out</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      {/* <Toolbar /> */}
      <Box sx={{ display: 'flex', backgroundColor: 'background.default', height: '100%' }}>
        <Box
          component="nav"
          sx={{
            width: 240,
            // height: '100vh',
            borderRight: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.default',
            // px: 2,
            pt: 3,
            height: 'calc(100vh - 64px)',
            // pt: "64px",
            position: 'sticky',
            // height: '100vh',
            // overflowY: 'auto',
          }}
        >
          {/* <Typography variant="subtitle2" sx={{ letterSpacing: 1.2, mb: 2 }}>
            Navigation
          </Typography> */}
          {/* <Divider sx={{ mb: 2, backgroundColor: 'black' }} /> */}
          <List sx={{ py: 0 }}>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                selected={location.pathname === item.path}
                onClick={() => {
                  if (location.pathname === item.path) {
                    return
                  }
                  navigate(item.path)
                }}
                sx={{
                  borderLeft: location.pathname === item.path ? '3px solid' : '3px solid transparent',
                  borderColor: location.pathname === item.path ? 'primary.main' : 'transparent',
                  pl: 2,
                }}
              >
                <ListItemIcon
                  sx={{
                    color: location.pathname === item.path ? 'primary.main' : 'text.primary',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      color: location.pathname === item.path ? 'primary.main' : 'text.primary'
                    }
                  }}
                />
              </ListItemButton>
            ))}
          </List>
        </Box>
        <Box
          component="main"
          sx={{
            flex: 1,
            py: 4,
            px: { xs: 2, md: 4 },
            overflowY: 'auto',
            height: 'calc(100vh - 64px)'
          }}
        >
          <Container maxWidth={false} sx={{ px: 0 }}>
            <Outlet />
          </Container>
        </Box>
      </Box>
    </Box>
  )
}
