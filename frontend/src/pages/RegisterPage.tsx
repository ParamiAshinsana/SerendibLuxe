import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorBanner } from '../components/ui/Status'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (displayName.trim().length < 2 || !email.includes('@') || password.length < 8) {
      setError('Name, a valid email, and an 8+ character password are required.')
      return
    }
    setSubmitting(true)
    try {
      await register({ displayName: displayName.trim(), email, password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to create this account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Join the atelier</p>
      <h1 className="mt-2 font-serif text-4xl">Create account</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {error ? <ErrorBanner message={error} /> : null}
        <label className="block text-sm">
          Full name
          <input
            required
            minLength={2}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <label className="block text-sm">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-gold-400 py-3 font-semibold text-emerald-950 disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-emerald-100/70">
        Already registered? <Link to="/login" className="text-gold-400">Sign in</Link>
      </p>
    </div>
  )
}
