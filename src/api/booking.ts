import type { HostProfile } from './auth';
import axiosClient from './axiosClient'
import type { EventType } from './event-types';

export interface Booking {
  startTime: string;

  endTime: string;

  attendeeEmail: string;

  attendeeName: string;

  referenceId: string;

  meetingLink: string;

  status: string;

  hostUser: HostProfile;

  eventType: EventType;
}

export interface BookingRequestDto {
  startTime: string;
  attendeeName: string;
  attendeeEmail: string;
}

export const createBooking = (request: BookingRequestDto, username: string, eventSlug: string) =>
  axiosClient.post<{ data: Booking }>(`/api/bookings/${username}/${eventSlug}`, request);

export const fetchBookingByReference = (id: string) =>
  axiosClient.get<{ data: Booking }>(`/api/bookings/${id}`)

export const fetchBookingsForHost = () =>
  axiosClient.get<{ data: Booking[] }>(`/api/bookings/host`)
