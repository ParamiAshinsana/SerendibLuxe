import { apiRequest } from './client'
import type { Booking, CreateBookingRequest } from './types'

export const bookingService = {
  create: (payload: CreateBookingRequest) =>
    apiRequest<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  list: () => apiRequest<Booking[]>('/api/bookings'),
  getById: (id: string) => apiRequest<Booking>(`/api/bookings/${id}`),
  cancel: (id: string) =>
    apiRequest<Booking>(`/api/bookings/${id}/cancel`, { method: 'PUT' }),
}
