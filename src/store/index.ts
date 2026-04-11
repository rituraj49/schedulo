import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import availabilityReducer from './availabilitySlice'
import bookingReducer from './bookingSlice'
import eventTypeReducer from './eventTypeSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    availability: availabilityReducer,
    booking: bookingReducer,
    eventType: eventTypeReducer
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
