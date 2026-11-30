import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../api/authService'
import { ApiError, getStoredToken, setStoredToken } from '../api/client'
import type { LoginRequest, RegisterRequest, UserProfile } from '../api/types'

interface AuthContextValue {
  user: UserProfile | null
  token: string | null
  loading: boolean
  login: (payload: LoginRequest) => Promise<void>
  register: (payload: RegisterRequest) => Promise<void>
  logout: () => void
  refresh: () => Promise<void>
  updateDisplayName: (displayName: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [token, setToken] = useState<string | null>(getStoredToken())
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const stored = getStoredToken()
    if (!stored) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return
    }
    try {
      const profile = await authService.me()
      setUser(profile)
      setToken(stored)
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setStoredToken(null)
        setUser(null)
        setToken(null)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (payload: LoginRequest) => {
    const result = await authService.login(payload)
    setStoredToken(result.accessToken)
    setToken(result.accessToken)
    setUser(result.user)
  }, [])

  const register = useCallback(async (payload: RegisterRequest) => {
    const result = await authService.register(payload)
    setStoredToken(result.accessToken)
    setToken(result.accessToken)
    setUser(result.user)
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setToken(null)
    setUser(null)
  }, [])

  const updateDisplayName = useCallback(async (displayName: string) => {
    const profile = await authService.updateProfile({ displayName })
    setUser(profile)
  }, [])

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, refresh, updateDisplayName }),
    [user, token, loading, login, register, logout, refresh, updateDisplayName],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
