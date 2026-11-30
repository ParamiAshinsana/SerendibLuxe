import { apiRequest } from './client'
import type { DestinationDetail, DestinationListItem } from './types'

export const destinationService = {
  list: () => apiRequest<DestinationListItem[]>('/api/destinations'),
  getById: (id: string) => apiRequest<DestinationDetail>(`/api/destinations/${id}`),
}
