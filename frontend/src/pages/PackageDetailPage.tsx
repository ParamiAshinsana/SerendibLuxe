import { Clock, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { packageService } from '../api/packageService'
import type { TravelPackage } from '../api/types'
import { ErrorBanner, PageSpinner } from '../components/ui/Status'
import { formatMoney } from '../lib/format'
import { imageForName } from '../lib/images'

export function PackageDetailPage() {
  const { id } = useParams()
  const [item, setItem] = useState<TravelPackage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    let active = true
    packageService
      .getById(id)
      .then((pkg) => {
        if (active) setItem(pkg)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof ApiError ? err.detail : 'Package not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) return <PageSpinner />
  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <ErrorBanner message={error ?? 'Package not found.'} />
      </div>
    )
  }

  return (
    <div>
      <img src={imageForName(item.destinationName)} alt="" className="h-80 w-full object-cover" />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold-400">
          <MapPin className="h-4 w-4" /> {item.destinationName ?? 'Sri Lanka'} · {item.destinationRegion}
        </p>
        <h1 className="mt-3 font-serif text-5xl">{item.name}</h1>
        <p className="mt-6 text-lg text-emerald-100/85">{item.summary}</p>
        {item.description ? <p className="mt-4 leading-relaxed text-emerald-100/75">{item.description}</p> : null}
        <div className="mt-8 flex flex-wrap gap-6 text-sm">
          <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" /> {item.durationDays} days</span>
          <span className="text-gold-400">{formatMoney(item.basePrice, item.currencyCode)}</span>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to={`/bookings/new?packageId=${item.id}`}
            className="rounded-full bg-gold-400 px-6 py-3 font-semibold text-emerald-950"
          >
            Request booking
          </Link>
          <Link to="/plan-trip" className="rounded-full border border-emerald-600 px-6 py-3">
            Customise with AI
          </Link>
        </div>
        <p className="mt-6 text-xs text-emerald-100/60">
          Booking creates a pending reservation. Payment is not collected in this release.
        </p>
      </div>
    </div>
  )
}
