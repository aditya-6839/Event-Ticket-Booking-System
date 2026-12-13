import api from './client';
import type { BookingItem, EventCategory, EventItem } from '../types';

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: EventCategory | '';
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export async function getEventsApi(): Promise<EventItem[]> {
  const { data } = await api.get<EventItem[]>('/events');
  return data;
}

export async function getEventByIdApi(eventId: string): Promise<EventItem> {
  const { data } = await api.get<EventItem>(`/events/${eventId}`);
  return data;
}

export async function searchEventsApi(filters: SearchFilters): Promise<EventItem[]> {
  const params: Record<string, string> = {};
  if (filters.name) params.name = filters.name;
  if (filters.venue) params.venue = filters.venue;
  if (filters.category) params.category = filters.category;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.minPrice) params.minPrice = filters.minPrice;
  if (filters.maxPrice) params.maxPrice = filters.maxPrice;

  const { data } = await api.get<EventItem[]>('/events/search', { params });
  return data;
}

export async function bookTicketsApi(eventId: string, tickets: number): Promise<BookingItem> {
  const { data } = await api.post<BookingItem>(`/events/${eventId}/book`, { tickets });
  return data;
}

export interface EventPayload {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export async function createEventApi(payload: EventPayload): Promise<EventItem> {
  const { data } = await api.post<EventItem>('/events', payload);
  return data;
}

export async function updateEventApi(
  eventId: string,
  payload: Partial<EventPayload>
): Promise<EventItem> {
  const { data } = await api.put<EventItem>(`/events/${eventId}`, payload);
  return data;
}

export async function deleteEventApi(eventId: string): Promise<void> {
  await api.delete(`/events/${eventId}`);
}

export async function addSeatsApi(eventId: string, seats: number): Promise<EventItem> {
  const { data } = await api.post<EventItem>(`/events/${eventId}/add-seats`, { seats });
  return data;
}
