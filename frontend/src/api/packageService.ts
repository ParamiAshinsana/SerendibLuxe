import { apiRequest, toQuery } from './client'
import type { PackageQuery, TravelPackage } from './types'

export const packageService = {
  list: (query: PackageQuery = {}) =>
    apiRequest<TravelPackage[]>(`/api/packages${toQuery({
      destinationId: query.destinationId,
      search: query.search,
      minDurationDays: query.minDurationDays,
      maxDurationDays: query.maxDurationDays,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
    })}`),
  getById: (id: string) => apiRequest<TravelPackage>(`/api/packages/${id}`),
}
