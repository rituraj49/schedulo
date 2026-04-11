# Schedulo Appointment Scheduler - UI Implementation Plan

## API Overview

### Discovered Endpoints

#### Authentication (`/api/auth/*`)
- `POST /api/auth/register` - Create account with name, email, password, timezone
- `POST /api/auth/login` - Login with email and password
- `GET /api/auth/me` - Get current authenticated user profile

#### Host Management (`/api/availabilities/*`)
- `GET /api/availabilities` - Fetch host's weekly availability slots
- `PUT /api/availabilities/update` - Update availability for each day of week with time slots

#### Event Types (`/api/event-type/*`)
- `GET /api/event-type` - Get all event types created by host
- `POST /api/event-type` - Create new event type (name, duration in minutes, pre/post buffers)

#### Booking (`/api/slots/*` and `/api/booking/*`)
- `POST /api/slots/available` - Get available time slots within a date range for an event type
- `POST /api/booking/create` - Create a booking (eventTypeId, startTime, attendee email, name)
- `GET /api/booking/{refId}` - Get booking confirmation by reference ID

---

## UI/UX Architecture

### 1. Landing Page
**Path:** `/`
- Call-to-action: "Schedule Appointments Easily"
- Two main buttons:
  - "Sign Up as Host" → Redirect to `/signup`
  - "Book an Appointment" → Redirect to host schedule page (need host identifier)
- Features overview section
- Footer with navigation

### 2. Authentication Pages

#### 2a. Sign Up Page
**Path:** `/signup`
- Form fields:
  - Full Name (required)
  - Email (required, unique validation)
  - Password (min 8 chars)
  - Timezone (dropdown/select)
  - Confirm Password
- Submit button → POST `/api/auth/register`
- On success: Store JWT token, redirect to `/dashboard`
- Link to login page

#### 2b. Login Page
**Path:** `/login`
- Form fields:
  - Email
  - Password
- Remember me (optional)
- Submit button → POST `/api/auth/login`
- On success: Store JWT token, redirect to `/dashboard`
- Link to signup page

---

### 3. Host Dashboard
**Path:** `/dashboard`
- Protected route (requires authentication)
- Navigation bar with:
  - Logo/Home link
  - User profile dropdown (name + timezone + logout)
- Main sections:
  - Quick stats (upcoming bookings, event types created)
  - Navigation tabs/menu:
    - My Availability
    - Event Types
    - Bookings
    - Sharing Link

---

### 4. Availability Setup Page
**Path:** `/dashboard/availability`
- Header: "Set Your Weekly Availability"
- Day-by-day availability selector (Mon-Sun):
  - Toggle "Available" for each day
  - Time range picker (start time, end time) for available days
  - Timezone display/selector
  - Option to duplicate settings to multiple days
- Submit button → PUT `/api/availabilities/update` (for each day with time slots)
- GET `/api/availabilities` on page load to pre-fill existing settings
- Save confirmation message

---

### 5. Event Types Management Page
**Path:** `/dashboard/event-types`
- Header: "Manage Your Event Types"
- List of created event types with:
  - Event name
  - Duration (in minutes)
  - Pre-booking buffer
  - Post-booking buffer
  - Copy shareable link button
  - Edit/Delete actions (optional)
- "Create New Event Type" button → Modal/Form
  - Event name (required)
  - Duration in minutes (required, 15-480 min)
  - Buffer before meeting (optional, default 0)
  - Buffer after meeting (optional, default 0)
  - Submit button → POST `/api/event-type`
- GET `/api/event-type` on page load to populate list

---

### 6. Bookings Management Page
**Path:** `/dashboard/bookings`
- List of all bookings with:
  - Event type name
  - Attendee name and email
  - Booking date/time
  - Status (CONFIRMED, PENDING, CANCELLED)
  - Meeting link (if available)
  - Booking reference ID
- Filters: By event type, by date range, by status
- Details modal when clicking a booking

---

### 7. Public Booking Page (Client View)
**Path:** `/:hostId/book/:eventTypeId` (or similar)
- Public page (no authentication required)
- Header with:
  - Host name and timezone
  - Event type name and duration
- Date/time picker:
  - Calendar selector for date range
  - POST `/api/slots/available` with date range → display available slots
  - Click to select a specific time slot
- Booking form:
  - Attendee name (required)
  - Attendee email (required)
  - Optional notes/description
  - Submit button → POST `/api/booking/create`
- On success → Redirect to confirmation page with reference ID

---

### 8. Booking Confirmation Page
**Path:** `/booking/confirm/:referenceId`
- Display booking details (GET `/api/booking/{refId}`)
  - Event type
  - Date and time
  - Host name
  - Attendee details
  - Meeting link (if provided by API)
  - Booking reference number
- Actions:
  - Add to calendar (ical export - optional)
  - Download confirmation
  - Share booking details

---

### 9. Share/Settings Page (Optional)
**Path:** `/dashboard/share`
- Display shareable URL for each event type
- Copy to clipboard buttons
- QR code generator for URL
- Customizable public page (optional)

---

## Technology Stack
- **Frontend Framework:** React (TSX)
- **UI Component Library:** Material-UI (MUI)
- **State Management:** Redux Toolkit (RTK)
- **Routing:** React Router v6+
- **HTTP Client:** Axios
- **Date/Time:** date-fns
- **Build:** Vite

---

## Implementation Phases

### Phase 1: Authentication & Core Structure
- [x] Install and configure Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- [x] Create Redux store (`src/store/index.ts`) with root reducer
- [x] Create typed `useAppDispatch` / `useAppSelector` hooks (`src/store/hooks.ts`)
- [x] Create `authSlice` with state: `{ user, token, status, error }`
  - Actions: `logout`
  - Thunks: `loginThunk`, `registerThunk`, `fetchMeThunk`
  - API response shape: `{ token, tokenType, userId, name, email, roles, hostProfile }` (wrapped in `data`)
- [x] Persist JWT token **and** user object to localStorage; rehydrate both on app load
- [x] Wrap app in `<Provider store={store}>` in `main.tsx`
- [x] Axios client (`src/api/axiosClient.ts`) with JWT Authorization header interceptor
- [x] Auth API functions (`src/api/auth.ts`): `login`, `register`, `getMe`
- [x] Landing page (`/`)
- [x] Sign up page (`/signup`) with timezone picker and client-side validation
- [x] Login page (`/login`)
- [x] Protected route wrapper — redirects to `/login` if no token; auto-fetches user on refresh
- [x] Dashboard layout (`/dashboard`) with AppBar, user avatar menu, and logout
- [x] Dashboard home with navigation cards to Availability, Event Types, Bookings

### Phase 2: Host Features
- [ ] Availability setup page
- [ ] Fetch and display current availability
- [ ] Update availability endpoint integration
- [ ] Event types management page
- [ ] Create, list event types

### Phase 3: Public Booking
- [ ] Public booking page
- [ ] Available slots fetching
- [ ] Booking creation
- [ ] Confirmation page
- [ ] Shareable links

### Phase 4: Bookings Dashboard & Polish
- [ ] Bookings list page
- [ ] Booking details/confirmation
- [ ] Share settings page
- [ ] UI refinement and responsive design
- [ ] Error handling and validation

---

## API Integration Requirements

### Environment Variables
- `VITE_API_BASE_URL=http://localhost:8080`

### JWT Token Management
- Token and user object stored in localStorage after login/register; rehydrated into Redux on app load
- Token injected via Axios request interceptor (`Authorization: Bearer <token>`)
- On `fetchMeThunk` failure (expired token), both token and user are cleared from Redux and localStorage
- Handle token expiry and refresh (if endpoint available)

### Error Handling
- Display user-friendly error messages from API errors
- Handle validation errors from request body
- Network error handling with retry logic (optional)

---

## Data Models Summary

| Entity | Key Fields |
|--------|-----------|
| User | userId, email, name, roles, hostProfile |
| HostProfile | id, authUserId, timezone, username |
| Availability | id, hostUser, dayOfWeek, startTime, endTime, timezone |
| EventType | id, hostUser, eventName, durationMinutes, bufferBefore, bufferAfter |
| Booking | id, hostUserId, eventTypeId, startTime, endTime, attendeeEmail, attendeeName, status, referenceId |
| Slot | startTime, endTime |

