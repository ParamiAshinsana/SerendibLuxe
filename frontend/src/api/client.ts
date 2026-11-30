const TOKEN_KEY = 'serendibluxe.accessToken'

export class ApiError extends Error {
  readonly status: number
  readonly detail: string
  readonly code?: string

  constructor(status: number, detail: string, code?: string) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
    this.code = code
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '')
  if (configured) {
    return configured
  }
  // Empty base uses the Vite /api proxy during local development.
  return import.meta.env.DEV ? '' : 'http://localhost:8080'
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

interface ErrorBody {
  detail?: string
  title?: string
  code?: string
  errors?: Record<string, string[]>
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ErrorBody
    if (body.errors) {
      const messages = Object.values(body.errors).flat()
      return new ApiError(response.status, messages.join(' ') || body.title || response.statusText, body.code)
    }
    return new ApiError(
      response.status,
      body.detail || body.title || response.statusText,
      body.code,
    )
  } catch {
    return new ApiError(response.status, response.statusText || 'Request failed')
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const token = getStoredToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
    })
  } catch {
    throw new ApiError(0, 'Unable to reach the SerendibLuxe API. Confirm the backend is running on port 8080.')
  }

  if (response.status === 204) {
    return undefined as T
  }

  if (!response.ok) {
    if (response.status === 401 && headers.has('Authorization')) {
      setStoredToken(null)
    }
    throw await parseError(response)
  }

  if (response.headers.get('content-type')?.includes('application/json')) {
    return (await response.json()) as T
  }

  return undefined as T
}

export function toQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}
