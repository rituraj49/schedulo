import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
// import AvailabilityPage from './pages/AvailabilityPage'
import DashboardHome from './pages/DashboardHome'
// import DashboardPage from './pages/DashboardPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
// import EventTypesPage from './pages/EventTypesPage'
import BookingPage from './pages/BookingPage'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
// import HostBookingsPage from './pages/HostBookingsPage'
import React, { Suspense } from 'react'

const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const EventTypesPage = React.lazy(() => import('./pages/EventTypesPage'));
const AvailabilityPage = React.lazy(() => import('./pages/AvailabilityPage'));
const HostBookingsPage = React.lazy(() => import('./pages/HostBookingsPage'));

function App() {
  const LazyWrapper = (Component: React.ComponentType) => {
    return (
      <Suspense fallback="Loading...">
        <Component />
      </Suspense>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sch/:username/:eventSlug" element={<BookingPage />} />
        <Route
          path="/booking/confirmation/:referenceId"
          element={<BookingConfirmationPage />}
        />

        <Route element={<ProtectedRoute />}>
          <Route element={LazyWrapper(DashboardPage)}>
            <Route path="/dashboard" element={<DashboardHome />} />
            <Route path="/dashboard/availability" element={LazyWrapper(AvailabilityPage)} />
            <Route path="/dashboard/event-types" element={LazyWrapper(EventTypesPage)} />
            <Route path="/dashboard/bookings" element={LazyWrapper(HostBookingsPage)} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
