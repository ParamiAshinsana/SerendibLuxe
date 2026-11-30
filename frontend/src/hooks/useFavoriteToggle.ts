import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { favoriteService } from '../api/favoriteService'
import { useAuth } from '../auth/AuthContext'

export function useFavoriteToggle(onChanged?: () => void) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function toggle(destinationId: string, isFavorite: boolean) {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } })
      return
    }
    setBusyId(destinationId)
    setError(null)
    try {
      if (isFavorite) {
        await favoriteService.remove(destinationId)
      } else {
        await favoriteService.add(destinationId)
      }
      onChanged?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to update favorites.')
    } finally {
      setBusyId(null)
    }
  }

  return { toggle, busyId, error }
}
