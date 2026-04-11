import axiosClient from './axiosClient'

export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface Slot {
  startTime: string
  endTime: string
}

export interface Availability {
  id: string
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
  timezone: string
}

export interface AvailabilityRequestDto {
  dayOfWeek: DayOfWeek
  slots: Slot[]
  timezone: string
}

export const fetchAvailabilities = () =>
  axiosClient.get<{ data: Availability[] }>('/api/availabilities')

export const updateAvailabilities = (payload: AvailabilityRequestDto[]) =>
  axiosClient.patch<{ data: Availability[] }>('/api/availabilities/update', payload)
