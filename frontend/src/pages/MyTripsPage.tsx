import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { itineraryService } from '../api/itineraryService'
import type { SavedItinerarySummary } from '../api/types'
import { EmptyState, ErrorBanner, PageSpinner } from '../components/ui/Status'
import { formatDate, formatMoney } from '../lib/format'

export function MyTripsPage() {
  const [items, setItems] = useState<SavedItinerarySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setItems(await itineraryService.list())
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to load trips.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Library</p>
          <h1 className="mt-2 font-serif text-5xl">My trips</h1>
        </div>
        <Link to="/plan-trip" className="text-sm text-gold-400">Plan another</Link>
      </div>
      {loading ? <PageSpinner /> : null}
      {error ? <div className="mt-6"><ErrorBanner message={error} onRetry={() => void load()} /></div> : null}
      {!loading && items.length === 0 ? (
        <div className="mt-8"><EmptyState title="No saved itineraries">Generate a plan, then save it from the planner.</EmptyState></div>
      ) : null}
      <ul className="mt-8 space-y-4">
        {items.map((trip) => (
          <li key={trip.id} className="rounded-2xl border border-emerald-800 bg-emerald-900/30 p-5">
            <Link to={`/my-trips/${trip.id}`} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl">{trip.title}</h2>
                <p className="text-sm text-emerald-100/70">
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)} · {trip.itemCount} experiences
                </p>
              </div>
              <span className="text-gold-400">{formatMoney(trip.budgetAmount, trip.currencyCode)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
