import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { bookingService } from '../api/bookingService'
import type { Booking } from '../api/types'
import { EmptyState, ErrorBanner, PageSpinner } from '../components/ui/Status'
import { bookingStatusLabel, formatDate, formatMoney } from '../lib/format'

export function BookingsPage() {
  const [items, setItems] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    bookingService
      .list()
      .then(setItems)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.detail : 'Unable to load bookings.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="font-serif text-5xl">Bookings</h1>
      {loading ? <PageSpinner /> : null}
      {error ? <div className="mt-6"><ErrorBanner message={error} /></div> : null}
      {!loading && items.length === 0 ? (
        <div className="mt-8"><EmptyState title="No bookings yet">Reserve a package or a saved itinerary to see it here.</EmptyState></div>
      ) : null}
      <ul className="mt-8 space-y-4">
        {items.map((booking) => (
          <li key={booking.id} className="rounded-2xl border border-emerald-800 p-5">
            <Link to={`/bookings/${booking.id}`} className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-gold-400">{booking.reference}</p>
                <h2 className="mt-1 font-serif text-2xl">{booking.packageName ?? booking.itineraryTitle ?? 'Reservation'}</h2>
                <p className="text-sm text-emerald-100/70">{formatDate(booking.travelStartDate)} · {booking.guestCount} guests</p>
              </div>
              <div className="text-right">
                <p>{bookingStatusLabel(booking.status)}</p>
                <p className="text-gold-400">{formatMoney(booking.totalAmount, booking.currencyCode)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
