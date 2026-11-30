import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { bookingService } from '../api/bookingService'
import { itineraryService } from '../api/itineraryService'
import { packageService } from '../api/packageService'
import type { SavedItineraryDetail, TravelPackage } from '../api/types'
import { ErrorBanner, PageSpinner, WarningBanner } from '../components/ui/Status'
import { formatMoney } from '../lib/format'

export function BookingNewPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const packageId = params.get('packageId')
  const itineraryId = params.get('itineraryId')
  const [pkg, setPkg] = useState<TravelPackage | null>(null)
  const [trip, setTrip] = useState<SavedItineraryDetail | null>(null)
  const [guestCount, setGuestCount] = useState(2)
  const [travelStartDate, setTravelStartDate] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (packageId) {
          const item = await packageService.getById(packageId)
          if (active) setPkg(item)
        }
        if (itineraryId) {
          const item = await itineraryService.getById(itineraryId)
          if (active) {
            setTrip(item)
            setTravelStartDate(item.startDate ?? '')
          }
        }
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.detail : 'Unable to load booking details.')
      } finally {
        if (active) setLoading(false)
      }
    }
    if (!packageId && !itineraryId) {
      setError('Choose a package or a saved itinerary before requesting a booking.')
      setLoading(false)
      return
    }
    void load()
    return () => {
      active = false
    }
  }, [packageId, itineraryId])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const booking = await bookingService.create({
        packageId,
        itineraryId,
        guestCount,
        travelStartDate: travelStartDate || null,
        notes: notes || null,
      })
      navigate(`/bookings/${booking.id}`)
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to create this booking.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageSpinner />

  return (
    <div className="mx-auto max-w-lg px-5 py-16">
      <h1 className="font-serif text-4xl">Request booking</h1>
      <div className="mt-4">
        <WarningBanner>No payment is taken. The API will create a pending reservation only.</WarningBanner>
      </div>
      {pkg ? (
        <p className="mt-6 text-emerald-100/80">
          {pkg.name} · {formatMoney(pkg.basePrice, pkg.currencyCode)} per booking unit
        </p>
      ) : null}
      {trip ? <p className="mt-6 text-emerald-100/80">Itinerary: {trip.title}</p> : null}
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {error ? <ErrorBanner message={error} /> : null}
        <label className="block text-sm">
          Guests
          <input
            type="number"
            min={1}
            max={50}
            value={guestCount}
            onChange={(event) => setGuestCount(Number(event.target.value))}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <label className="block text-sm">
          Travel start date
          <input
            type="date"
            value={travelStartDate}
            onChange={(event) => setTravelStartDate(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <label className="block text-sm">
          Notes
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3"
          />
        </label>
        <button type="submit" disabled={submitting || (!packageId && !itineraryId)} className="w-full rounded-full bg-gold-400 py-3 font-semibold text-emerald-950">
          {submitting ? 'Creating reservation…' : 'Confirm request'}
        </button>
      </form>
      <Link to="/packages" className="mt-6 inline-block text-sm text-gold-400">Back to packages</Link>
    </div>
  )
}
