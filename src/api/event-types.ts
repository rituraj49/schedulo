import type { HostProfile } from './auth';
import axiosClient from './axiosClient'

export interface EventType {
  id: string;
  hostUser: HostProfile;
  eventName: string;
  eventSlug: string;
  eventLink: string;
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
}

export interface EventTypeRequestDto {
  eventName: string;
  durationMinutes: number;
}

export const createEventType = (request: EventTypeRequestDto) =>
  axiosClient.post<{ data: EventType }>('/api/event-types', request);

export const fetchEventTypesByUsername = (username: string) =>
  axiosClient.get<{ data: EventType[] }>(`/api/event-types/${username}`)
