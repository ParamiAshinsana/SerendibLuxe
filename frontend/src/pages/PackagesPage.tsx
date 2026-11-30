import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { packageService } from '../api/packageService'
import type { TravelPackage } from '../api/types'
import { PackageCard } from '../components/cards/PackageCard'
import { EmptyState, ErrorBanner, PageSpinner } from '../components/ui/Status'

export function PackagesPage() {
  const [items, setItems] = useState<TravelPackage[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load(term = search) {
    setLoading(true)
    setError(null)
    try {
      setItems(await packageService.list({ search: term || undefined }))
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to load packages.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Signatures</p>
      <h1 className="mt-2 font-serif text-5xl">Travel packages</h1>
      <form
        className="mt-8"
        onSubmit={(event) => {
          event.preventDefault()
          void load()
        }}
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search packages or destinations"
          className="w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3 md:max-w-md"
        />
      </form>
      {loading ? <PageSpinner /> : null}
      {error ? <div className="mt-6"><ErrorBanner message={error} onRetry={() => void load()} /></div> : null}
      {!loading && !error && items.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No published packages">Seed the catalog or try a different search.</EmptyState>
        </div>
      ) : null}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {items.map((item) => (
          <PackageCard key={item.id} travelPackage={item} />
        ))}
      </div>
    </div>
  )
}
