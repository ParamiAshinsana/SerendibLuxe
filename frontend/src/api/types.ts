export type UserRole =
  | 'Traveler'
  | 'TourGuide'
  | 'Chauffeur'
  | 'TravelCoordinator'
  | 'Administrator'

export type BookingStatus =
  | 'Draft'
  | 'PendingPayment'
  | 'Confirmed'
  | 'Cancelled'
  | 'Completed'

export interface UserProfile {
  id: string
  email: string
  displayName: string
  role: UserRole
  isActive: boolean
}

export interface AuthResponse {
  accessToken: string
  expiresAtUtc: string
  user: UserProfile
}

export interface RegisterRequest {
  email: string
  password: string
  displayName: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface UpdateProfileRequest {
  displayName: string
}

export interface DestinationListItem {
  id: string
  name: string
  slug: string
  region: string
  summary: string | null
  isFavorite: boolean
}

export interface DestinationDetail {
  id: string
  name: string
  slug: string
  region: string
  summary: string | null
  description: string | null
  latitude: number | null
  longitude: number | null
  isFavorite: boolean
}

export interface TravelPackage {
  id: string
  name: string
  slug: string
  summary: string | null
  description: string | null
  durationDays: number
  basePrice: number
  currencyCode: string
  destinationId: string | null
  destinationName: string | null
  destinationRegion: string | null
}

export interface PackageQuery {
  destinationId?: string
  search?: string
  minDurationDays?: number
  maxDurationDays?: number
  minPrice?: number
  maxPrice?: number
}

export interface ItineraryPlanRequest {
  userMessage: string
  budgetAmount: number | null
  currencyCode: string
  durationDays: number | null
  startDate: string | null
  preferredDestinations: string[]
  interests: string[]
  groupSize: number
}

export interface ItineraryActivityPlan {
  title: string
  destinationSlug: string | null
  notes: string | null
  estimatedCost: number | null
  currencyCode: string | null
}

export interface ItineraryDayPlan {
  dayNumber: number
  activities: ItineraryActivityPlan[]
}

export interface ItineraryPlanResponse {
  title: string
  days: ItineraryDayPlan[]
  estimatedTotal: number | null
  currencyCode: string
  warnings: string[]
  source: string
}

export interface SaveItineraryRequest {
  title: string
  startDate: string | null
  endDate: string | null
  budgetAmount: number | null
  currencyCode: string
  plan: ItineraryPlanResponse | null
}

export interface UpdateItineraryItemRequest {
  id?: string | null
  dayNumber: number
  sortOrder: number
  title: string
  notes: string | null
  estimatedCost: number | null
  currencyCode: string | null
  destinationId: string | null
}

export interface UpdateSavedItineraryRequest {
  title: string
  startDate: string | null
  endDate: string | null
  budgetAmount: number | null
  currencyCode: string
  items: UpdateItineraryItemRequest[]
}

export interface SavedItinerarySummary {
  id: string
  title: string
  startDate: string | null
  endDate: string | null
  budgetAmount: number | null
  currencyCode: string
  itemCount: number
  createdAtUtc: string
}

export interface SavedItineraryItem {
  id: string
  dayNumber: number
  sortOrder: number
  title: string
  notes: string | null
  estimatedCost: number | null
  currencyCode: string | null
  destinationName: string | null
}

export interface SavedItineraryDetail {
  id: string
  title: string
  startDate: string | null
  endDate: string | null
  budgetAmount: number | null
  currencyCode: string
  items: SavedItineraryItem[]
}

export interface Favorite {
  id: string
  destinationId: string
  name: string
  slug: string
  region: string
  summary: string | null
  createdAtUtc: string
}

export interface CreateBookingRequest {
  itineraryId?: string | null
  packageId?: string | null
  guestCount: number
  travelStartDate?: string | null
  notes?: string | null
}

export interface Booking {
  id: string
  reference: string
  status: BookingStatus
  totalAmount: number
  currencyCode: string
  itineraryId: string | null
  itineraryTitle: string | null
  packageId: string | null
  packageName: string | null
  guestCount: number
  travelStartDate: string | null
  notes: string | null
  createdAtUtc: string
}
