import { apiRequest } from './client'
import type { Favorite } from './types'

export const favoriteService = {
  list: () => apiRequest<Favorite[]>('/api/favorites'),
  add: (destinationId: string) =>
    apiRequest<Favorite>(`/api/favorites/${destinationId}`, { method: 'POST' }),
  remove: (destinationId: string) =>
    apiRequest<void>(`/api/favorites/${destinationId}`, { method: 'DELETE' }),
}
