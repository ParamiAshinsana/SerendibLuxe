import { Heart, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { destinationService } from '../api/destinationService'
import type { DestinationDetail } from '../api/types'
import { ErrorBanner, PageSpinner } from '../components/ui/Status'
import { useFavoriteToggle } from '../hooks/useFavoriteToggle'
import { imageForSlug } from '../lib/images'

export function DestinationDetailPage() {
  const { id } = useParams()
  const [destination, setDestination] = useState<DestinationDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      setDestination(await destinationService.getById(id))
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Destination not found.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [id])

  const { toggle, busyId, error: favoriteError } = useFavoriteToggle(() => {
    void load()
  })

  if (loading) return <PageSpinner label="Loading destination" />
  if (error || !destination) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <ErrorBanner message={error ?? 'Destination not found.'} />
      </div>
    )
  }

  return (
    <div>
      <img src={imageForSlug(destination.slug)} alt="" className="h-80 w-full object-cover" />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold-400">
          <MapPin className="h-4 w-4" /> {destination.region}
        </p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="font-serif text-5xl">{destination.name}</h1>
          <button
            type="button"
            disabled={busyId === destination.id}
            onClick={() => void toggle(destination.id, destination.isFavorite)}
            className="rounded-full border border-emerald-700 p-3"
            aria-label="Toggle favorite"
          >
            <Heart className={`h-5 w-5 ${destination.isFavorite ? 'fill-gold-400 text-gold-400' : ''}`} />
          </button>
        </div>
        {favoriteError ? <div className="mt-4"><ErrorBanner message={favoriteError} /></div> : null}
        <p className="mt-6 text-lg text-emerald-100/85">{destination.summary}</p>
        {destination.description ? (
          <p className="mt-4 leading-relaxed text-emerald-100/75">{destination.description}</p>
        ) : null}
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/plan-trip" className="rounded-full bg-gold-400 px-6 py-3 font-semibold text-emerald-950">
            Plan around {destination.name}
          </Link>
          <Link to="/packages" className="rounded-full border border-emerald-600 px-6 py-3">
            Browse packages
          </Link>
        </div>
      </div>
    </div>
  )
}
