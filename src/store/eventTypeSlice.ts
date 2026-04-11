import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as api from '../api/event-types'
import { extractApiError } from '../api/apiError'
import type { EventType } from '../api/event-types'

interface EventTypeState {
  items: EventType[]
  newEventType: EventType | null,
  status: 'idle' | 'loading' | 'failed'
  saveStatus: 'idle' | 'loading' | 'success' | 'failed'
  error: string | null
}

const initialState: EventTypeState = {
  items: [],
  newEventType: null,
  status: 'idle',
  saveStatus: 'idle',
  error: null,
}

export const fetchEventTypesThunk = createAsyncThunk(
  'event-type/fetch',
  async (payload: string, { rejectWithValue }) => {
    try {
      console.log("fetching event types for username: ", payload)
      const { data } = await api.fetchEventTypesByUsername(payload)
      console.log("event type fetch response: ", data);
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to load availability'))
    }
  }
)

export const createEventTypesThunk = createAsyncThunk(
  'event-type/create',
  async (payload: api.EventTypeRequestDto, { rejectWithValue }) => {
    try {
      const { data } = await api.createEventType(payload)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to save availability'))
    }
  }
)

const eventTypeSlice = createSlice({
  name: 'event-type',
  initialState,
  reducers: {
    resetSaveStatus(state) {
      state.saveStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventTypesThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchEventTypesThunk.fulfilled, (state, { payload }) => {
        state.status = 'idle'
        state.items = payload ?? []
      })
      .addCase(fetchEventTypesThunk.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload as string
      })
      .addCase(createEventTypesThunk.pending, (state) => {
        state.saveStatus = 'loading'
        state.error = null
      })
      .addCase(createEventTypesThunk.fulfilled, (state, { payload }) => {
        state.saveStatus = 'success'
        state.newEventType = payload
      })
      .addCase(createEventTypesThunk.rejected, (state, { payload }) => {
        state.saveStatus = 'failed'
        state.error = payload as string
      })
  },
})

export const { resetSaveStatus } = eventTypeSlice.actions
export default eventTypeSlice.reducer
