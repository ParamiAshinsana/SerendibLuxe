import { apiRequest } from './client'
import type { AuthResponse, LoginRequest, RegisterRequest, UpdateProfileRequest, UserProfile } from './types'

export const authService = {
  register: (payload: RegisterRequest) =>
    apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginRequest) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<UserProfile>('/api/auth/me'),

  updateProfile: (payload: UpdateProfileRequest) =>
    apiRequest<UserProfile>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
}
