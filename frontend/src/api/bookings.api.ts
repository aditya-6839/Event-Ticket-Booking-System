import api from './client';
import type { BookingItem } from '../types';

export async function getMyBookingsApi(): Promise<BookingItem[]> {
  const { data } = await api.get<BookingItem[]>('/bookings/me');
  return data;
}

export async function cancelBookingApi(bookingId: string): Promise<BookingItem> {
  const { data } = await api.post<BookingItem>(`/bookings/${bookingId}/cancel`);
  return data;
}
