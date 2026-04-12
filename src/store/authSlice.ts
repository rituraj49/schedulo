import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authApi from '../api/auth'
import type { AuthUser, HostProfileRequestDto, LoginPayload, RegisterPayload } from '../api/auth'
import { extractApiError } from '../api/apiError'

interface AuthState {
  user: AuthUser | null
  token: string | null
  status: 'idle' | 'loading' | 'failed'
  error: string | null
}

const storedUser = localStorage.getItem('user')

const initialState: AuthState = {
  user: storedUser ? (JSON.parse(storedUser) as AuthUser) : null,
  token: localStorage.getItem('token'),
  status: 'idle',
  error: null,
}

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      const { data } = await authApi.login(payload)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Login failed'))
    }
  }
)

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (payload: RegisterPayload, { rejectWithValue }) => {
    try {
      const { data } = await authApi.register(payload)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Registration failed'))
    }
  }
)

export const fetchMeThunk = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authApi.getMe()
      return data.data
    } catch {
      return rejectWithValue('Session expired')
    }
  }
)

export const updateTimezoneThunk = createAsyncThunk(
  'auth/updateTimezone',
  async (payload: HostProfileRequestDto, { rejectWithValue }) => {
    try {
      const { data } = await authApi.updateHostUser(payload)
      return data.data
    } catch (err: unknown) {
      return rejectWithValue(extractApiError(err, 'Unable to update timezone'))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null
      state.user = null
      state.status = 'idle'
      state.error = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
  extraReducers: (builder) => {
    const pendingHandler = (state: AuthState) => {
      state.status = 'loading'
      state.error = null
    }
    const rejectedHandler = (state: AuthState, action: { payload?: unknown }) => {
      state.status = 'failed'
      state.error = (action.payload as string) ?? 'Something went wrong'
    }

    builder
      .addCase(loginThunk.pending, pendingHandler)
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        const { token, tokenType: _tokenType, ...user } = payload
        state.status = 'idle'
        state.token = token
        state.user = user
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
      })
      .addCase(loginThunk.rejected, rejectedHandler)
      .addCase(registerThunk.pending, pendingHandler)
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        const { token, tokenType: _tokenType, ...user } = payload
        state.status = 'idle'
        state.token = token
        state.user = user
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
      })
      .addCase(registerThunk.rejected, rejectedHandler)
        .addCase(fetchMeThunk.pending, pendingHandler)
        .addCase(fetchMeThunk.fulfilled, (state, { payload }) => {
          state.status = 'idle'
          state.user = payload
          localStorage.setItem('user', JSON.stringify(payload))
        })
        .addCase(fetchMeThunk.rejected, (state) => {
          state.status = 'idle'
          state.token = null
          state.user = null
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        })
        .addCase(updateTimezoneThunk.pending, pendingHandler)
        .addCase(updateTimezoneThunk.fulfilled, (state, { payload }) => {
          state.status = 'idle'
          if (state.user) {
            state.user = { ...state.user, hostProfile: payload }
            localStorage.setItem('user', JSON.stringify(state.user))
          }
        })
        .addCase(updateTimezoneThunk.rejected, rejectedHandler)
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer
