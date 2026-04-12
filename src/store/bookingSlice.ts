import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { extractApiError } from '../api/apiError'
import {
  createBooking,
  fetchBookingByReference,
  fetchBookingsForHost,
  type Booking,
  type BookingRequestDto,
} from '../api/booking'
import { fetchAvailableSlots, type Slot, type SlotRequestDto } from '../api/slots'

interface BookingState {
  slots: Slot[]
  status: 'idle' | 'loading' | 'failed'
  error: string | null
  createBookingStatus: 'idle' | 'loading' | 'success' | 'failed'
  createBookingError: string | null
  createdBooking: Booking | null
  bookingDetailsStatus: 'idle' | 'loading' | 'success' | 'failed'
  bookingDetailsError: string | null
  bookingDetails: Booking | null
  hostBookings: Booking[]
  hostBookingsStatus: 'idle' | 'loading' | 'failed'
  hostBookingsError: string | null
}

const initialState: BookingState = {
  slots: [],
  status: 'idle',
  error: null,
  createBookingStatus: 'idle',
  createBookingError: null,
  createdBooking: null,
  bookingDetailsStatus: 'idle',
  bookingDetailsError: null,
  bookingDetails: null,
  hostBookings: [],
  hostBookingsStatus: 'idle',
  hostBookingsError: null,
}

export const fetchSlotsThunk = createAsyncThunk(
  'booking/fetchSlots',
  async (payload: SlotRequestDto, { rejectWithValue }) => {
    try {
      const { data } = await fetchAvailableSlots(payload)
      return data.data.slotsAvailable
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to load available slots'))
    }
  }
)

interface CreateBookingPayload {
  username: string
  eventSlug: string
  payload: BookingRequestDto
}

export const createBookingThunk = createAsyncThunk(
  'booking/create',
  async ({ username, eventSlug, payload }: CreateBookingPayload, { rejectWithValue }) => {
    try {
      const { data } = await createBooking(payload, username, eventSlug)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to create booking'))
    }
  },
)

export const fetchBookingByReferenceThunk = createAsyncThunk(
  'booking/fetchByReference',
  async (referenceId: string, { rejectWithValue }) => {
    try {
      const { data } = await fetchBookingByReference(referenceId)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to load booking details'))
    }
  },
)

export const fetchBookingsForHostThunk = createAsyncThunk(
  'booking/fetchHostBookings',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await fetchBookingsForHost()
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to load host bookings'))
    }
  },
)

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    resetError(state) {
      state.error = null
    },
    resetBookingStatus(state) {
      state.createBookingStatus = 'idle'
      state.createBookingError = null
      state.createdBooking = null
    },
    resetBookingDetails(state) {
      state.bookingDetailsStatus = 'idle'
      state.bookingDetailsError = null
      state.bookingDetails = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSlotsThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchSlotsThunk.fulfilled, (state, { payload }) => {
        state.status = 'idle'
        state.slots = payload ?? []
      })
      .addCase(fetchSlotsThunk.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload as string
      })
      .addCase(createBookingThunk.pending, (state) => {
        state.createBookingStatus = 'loading'
        state.createBookingError = null
      })
      .addCase(createBookingThunk.fulfilled, (state, { payload }) => {
        state.createBookingStatus = 'success'
        state.createdBooking = payload ?? null
      })
      .addCase(createBookingThunk.rejected, (state, { payload }) => {
        state.createBookingStatus = 'failed'
        state.createBookingError = payload as string
      })
      .addCase(fetchBookingByReferenceThunk.pending, (state) => {
        state.bookingDetailsStatus = 'loading'
        state.bookingDetailsError = null
      })
      .addCase(fetchBookingByReferenceThunk.fulfilled, (state, { payload }) => {
        state.bookingDetailsStatus = 'success'
        state.bookingDetails = payload ?? null
      })
      .addCase(fetchBookingByReferenceThunk.rejected, (state, { payload }) => {
        state.bookingDetailsStatus = 'failed'
        state.bookingDetailsError = payload as string
      })
      .addCase(fetchBookingsForHostThunk.pending, (state) => {
        state.hostBookingsStatus = 'loading'
        state.hostBookingsError = null
      })
      .addCase(fetchBookingsForHostThunk.fulfilled, (state, { payload }) => {
        state.hostBookingsStatus = 'idle'
        state.hostBookings = payload ?? []
      })
      .addCase(fetchBookingsForHostThunk.rejected, (state, { payload }) => {
        state.hostBookingsStatus = 'failed'
        state.hostBookingsError = payload as string
      })
  },
})

export const { resetError, resetBookingStatus, resetBookingDetails } = bookingSlice.actions
export default bookingSlice.reducer
