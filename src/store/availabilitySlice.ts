import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as api from '../api/availabilities'
import type { Availability, AvailabilityRequestDto } from '../api/availabilities'
import { extractApiError } from '../api/apiError'

interface AvailabilityState {
  items: Availability[]
  status: 'idle' | 'loading' | 'success' | 'failed'
  saveStatus: 'idle' | 'loading' | 'success' | 'failed'
  error: string | null
}

const initialState: AvailabilityState = {
  items: [],
  status: 'idle',
  saveStatus: 'idle',
  error: null,
}

export const fetchAvailabilitiesThunk = createAsyncThunk(
  'availability/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchAvailabilities()
      return data.data
    } catch (err: unknown) {
      console.error("error while fetching avilabilities: ", err)
      return rejectWithValue(extractApiError(err, 'Failed to load availability'))
    }
  }
)

export const updateAvailabilitiesThunk = createAsyncThunk(
  'availability/update',
  async (payload: AvailabilityRequestDto[], { rejectWithValue }) => {
    try {
      const { data } = await api.updateAvailabilities(payload)
      console.log("data fetched availanbiligf: ", data)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Failed to save availability'))
    }
  }
)

const availabilitySlice = createSlice({
  name: 'availability',
  initialState,
  reducers: {
    resetSaveStatus(state) {
      state.saveStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAvailabilitiesThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchAvailabilitiesThunk.fulfilled, (state, { payload }) => {
        state.status = 'success'
        state.items = payload ?? []
      })
      .addCase(fetchAvailabilitiesThunk.rejected, (state, { payload }) => {
        console.log('setting status failed: ', payload)
        state.status = 'failed'
        state.error = payload as string
      })
      .addCase(updateAvailabilitiesThunk.pending, (state) => {
        state.saveStatus = 'loading'
        state.error = null
      })
      .addCase(updateAvailabilitiesThunk.fulfilled, (state, { payload }) => {
        state.saveStatus = 'success'
        state.items = payload ?? []
      })
      .addCase(updateAvailabilitiesThunk.rejected, (state, { payload }) => {
        state.saveStatus = 'failed'
        state.error = payload as string
      })
  },
})

export const { resetSaveStatus } = availabilitySlice.actions
export default availabilitySlice.reducer
