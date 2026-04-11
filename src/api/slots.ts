import axiosClient from './axiosClient'

export interface Slot {
  startTime: string;

  endTime: string;
}

export interface SlotResponse {
  slotsAvailable: Slot[]
}

export interface SlotRequestDto {
  username: string;
  eventSlug: string;
  startDate: string;
  endDate: string
}

export const fetchAvailableSlots = (request: SlotRequestDto) =>
  axiosClient.post<{ data: SlotResponse }>(`/api/slots/available`, request);
