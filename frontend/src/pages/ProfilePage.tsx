import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorBanner } from '../components/ui/Status'

export function ProfilePage() {
  const { user, updateDisplayName } = useAuth()
  const [displayName, setDisplayName] = useState(user?.displayName ?? '')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.')
      return
    }
    setSaving(true)
    try {
      await updateDisplayName(displayName.trim())
      setMessage('Profile updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-16">
      <h1 className="font-serif text-4xl">Profile</h1>
      <p className="mt-2 text-sm text-emerald-100/70">{user?.email}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {error ? <ErrorBanner message={error} /> : null}
        {message ? <p className="text-sm text-gold-400">{message}</p> : null}
        <label className="block text-sm">
          Display name
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <button type="submit" disabled={saving} className="rounded-full bg-gold-400 px-6 py-3 font-semibold text-emerald-950">
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}
