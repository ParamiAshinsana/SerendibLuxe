import { useEffect, useMemo, useState } from 'react'
import { ApiError } from '../api/client'
import { destinationService } from '../api/destinationService'
import type { DestinationListItem } from '../api/types'
import { DestinationCard } from '../components/cards/DestinationCard'
import { EmptyState, ErrorBanner, PageSpinner } from '../components/ui/Status'
import { useFavoriteToggle } from '../hooks/useFavoriteToggle'

export function DestinationsPage() {
  const [items, setItems] = useState<DestinationListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState('all')

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setItems(await destinationService.list())
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to load destinations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const { toggle, busyId, error: favoriteError } = useFavoriteToggle(() => {
    void load()
  })

  const regions = useMemo(
    () => ['all', ...[...new Set(items.map((item) => item.region))].sort()],
    [items],
  )

  const filtered = items.filter((item) => {
    const matchesRegion = region === 'all' || item.region === region
    const term = search.trim().toLowerCase()
    const matchesSearch =
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.region.toLowerCase().includes(term) ||
      (item.summary ?? '').toLowerCase().includes(term)
    return matchesRegion && matchesSearch
  })

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Island atlas</p>
      <h1 className="mt-2 font-serif text-5xl">Destinations</h1>
      <div className="mt-8 flex flex-col gap-4 md:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search places"
          className="flex-1 rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
        />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3 md:w-56"
        >
          {regions.map((item) => (
            <option key={item} value={item}>
              {item === 'all' ? 'All regions' : item}
            </option>
          ))}
        </select>
      </div>
      {favoriteError ? <div className="mt-4"><ErrorBanner message={favoriteError} /></div> : null}
      {loading ? <PageSpinner label="Loading destinations" /> : null}
      {error ? <div className="mt-6"><ErrorBanner message={error} onRetry={() => void load()} /></div> : null}
      {!loading && !error && filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No destinations found">
            The catalog is empty or no places match this filter. Confirm MySQL is seeded.
          </EmptyState>
        </div>
      ) : null}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {filtered.map((destination) => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            favoriteBusy={busyId === destination.id}
            onFavorite={(item) => void toggle(item.id, item.isFavorite)}
          />
        ))}
      </div>
    </div>
  )
}
