import axiosClient from './axiosClient'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  timezone: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface HostProfile {
  id: string
  authUserId: string
  timezone: string
  name: string
  username: string
}

export interface AuthUser {
  userId: string
  name: string
  email: string
  roles: string[]
  hostProfile: HostProfile
}

export interface AuthResponse extends AuthUser {
  token: string
  tokenType: string
}

export interface HostProfileRequestDto {
  timezone: string;
}

export const register = (payload: RegisterPayload) =>
  axiosClient.post<{ data: AuthResponse }>('/api/auth/register', payload)

export const login = (payload: LoginPayload) =>
  axiosClient.post<{ data: AuthResponse }>('/api/auth/login', payload)

export const getMe = () =>
  axiosClient.get<{ data: AuthUser }>('/api/auth/me')

export const updateHostUser = (payload: HostProfileRequestDto) =>
  axiosClient.patch<{ data: HostProfile }>('/api/host-user/update', payload)