import { apiRequest } from './client'
import type {
  ItineraryPlanRequest,
  ItineraryPlanResponse,
  SaveItineraryRequest,
  SavedItineraryDetail,
  SavedItinerarySummary,
  UpdateSavedItineraryRequest,
} from './types'

export const itineraryService = {
  plan: (payload: ItineraryPlanRequest) =>
    apiRequest<ItineraryPlanResponse>('/api/itineraries/plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  list: () => apiRequest<SavedItinerarySummary[]>('/api/itineraries'),

  getById: (id: string) => apiRequest<SavedItineraryDetail>(`/api/itineraries/${id}`),

  save: (payload: SaveItineraryRequest) =>
    apiRequest<SavedItineraryDetail>('/api/itineraries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateSavedItineraryRequest) =>
    apiRequest<SavedItineraryDetail>(`/api/itineraries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<void>(`/api/itineraries/${id}`, { method: 'DELETE' }),
}
