import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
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
import MenuIcon from '@mui/icons-material/Menu'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { logout } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const drawerWidth = 240

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAppSelector((s) => s.auth.user)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleNavigate = (path: string) => {
    if (location.pathname === path) {
      setMobileNavOpen(false)
      return
    }

    navigate(path)
    setMobileNavOpen(false)
  }

  const navItems = [
    { label: 'Event Types', path: '/dashboard/event-types', icon: <EventIcon /> },
    { label: 'Availability', path: '/dashboard/availability', icon: <CalendarMonthIcon /> },
    { label: 'Bookings', path: '/dashboard/bookings', icon: <BookOnlineIcon /> },
  ]

  const sidebarContent = (mobile = false) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, height: mobile ? '100%' : 'auto' }}>
      {mobile ? (
        <>
          <Box sx={{ px: 2.5, pt: 3, pb: 2.5 }}>
            <Typography
              variant="h6"
              sx={{ cursor: 'pointer', fontWeight: 700, mb: 3 }}
              onClick={() => handleNavigate('/dashboard')}
            >
              Schedulo
            </Typography>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ display: 'block', letterSpacing: 1.6, lineHeight: 1.2 }}
            >
              Welcome
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.1, mt: 0.5 }}>
              {user?.name ?? 'User'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
              {user?.hostProfile?.timezone ?? 'Timezone unavailable'}
            </Typography>
          </Box>
          <Divider />
        </>
      ) : null}
      <List sx={{ py: 0, pt: mobile ? 3 : 0, flex: 1, backgroundColor: 'background.default' }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => handleNavigate(item.path)}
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
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Button fullWidth variant="outlined" color="inherit" onClick={handleLogout}>
          Log out
        </Button>
      </Box>
    </Box>
  )

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column',
      height: '100vh', backgroundColor: 'background.default',
      margin: 0, padding: 0,
      overflow: 'hidden',
    }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: { xs: 'none', md: 'block' },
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
      <IconButton
        color="inherit"
        onClick={() => setMobileNavOpen(true)}
        sx={{
          display: { xs: mobileNavOpen ? 'none' : 'inline-flex', md: 'none' },
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: (theme) => theme.zIndex.drawer + 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          boxShadow: 1,
        }}
      >
        <MenuIcon />
      </IconButton>
      <Box sx={{
        display: 'flex', backgroundColor: 'background.default',
        flex: 1,
        minHeight: 0,
      }}>
        <Drawer
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          variant="temporary"
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
        >
          <Box
            component="nav"
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRight: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.default',
            }}
          >
            {sidebarContent(true)}
          </Box>
        </Drawer>
        <Box
          component="nav"
          sx={{
            width: drawerWidth,
            display: { xs: 'none', md: 'flex' },
            borderRight: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.default',
            alignSelf: 'stretch',
            flexShrink: 0,
            overflow: 'hidden',
            flexDirection: 'column',
          }}
        >
          {sidebarContent()}
        </Box>
        <Box
          component="main"
          sx={{
            flex: 1,
            overflowY: 'auto',
            boxSizing: 'border-box',
            minHeight: 0,
          }}
        >
          <Box
            sx={{
              px: { xs: 2, md: 4 },
              pt: { xs: 9, md: 4 },
              pb: 4,
              boxSizing: 'border-box',
            }}
          >
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
