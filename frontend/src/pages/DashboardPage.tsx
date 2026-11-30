import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { bookingService } from '../api/bookingService'
import { favoriteService } from '../api/favoriteService'
import { itineraryService } from '../api/itineraryService'
import type { Booking, Favorite, SavedItinerarySummary } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { EmptyState, ErrorBanner, PageSpinner } from '../components/ui/Status'
import { bookingStatusLabel, formatDate, formatMoney } from '../lib/format'

export function DashboardPage() {
  const { user } = useAuth()
  const [trips, setTrips] = useState<SavedItinerarySummary[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([itineraryService.list(), bookingService.list(), favoriteService.list()])
      .then(([nextTrips, nextBookings, nextFavorites]) => {
        if (!active) return
        setTrips(nextTrips)
        setBookings(nextBookings)
        setFavorites(nextFavorites)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof ApiError ? err.detail : 'Unable to load your dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const upcoming = bookings.filter((item) => item.status !== 'Cancelled' && item.status !== 'Completed')
  const previous = bookings.filter((item) => item.status === 'Cancelled' || item.status === 'Completed')

  if (loading) return <PageSpinner label="Opening your atelier" />

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Member</p>
      <h1 className="mt-2 font-serif text-5xl">{user?.displayName}</h1>
      <p className="mt-2 text-emerald-100/70">{user?.email} · {user?.role}</p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link to="/profile" className="rounded-full border border-emerald-600 px-4 py-2">Edit profile</Link>
        <Link to="/plan-trip" className="rounded-full bg-gold-400 px-4 py-2 text-emerald-950">Plan a trip</Link>
        <Link to="/my-trips" className="rounded-full border border-emerald-600 px-4 py-2">My trips</Link>
        <Link to="/bookings" className="rounded-full border border-emerald-600 px-4 py-2">Bookings</Link>
      </div>

      {error ? <div className="mt-6"><ErrorBanner message={error} /></div> : null}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-emerald-800 p-6">
          <h2 className="font-serif text-2xl">Upcoming trips</h2>
          {upcoming.length === 0 ? (
            <div className="mt-4"><EmptyState title="No upcoming bookings">Request a package or save an itinerary first.</EmptyState></div>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {upcoming.map((booking) => (
                <li key={booking.id}>
                  <Link to={`/bookings/${booking.id}`} className="flex justify-between">
                    <span>{booking.packageName ?? booking.itineraryTitle ?? booking.reference}</span>
                    <span className="text-gold-400">{bookingStatusLabel(booking.status)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-3xl border border-emerald-800 p-6">
          <h2 className="font-serif text-2xl">Previous trips</h2>
          {previous.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-100/70">Completed and cancelled bookings will appear here.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {previous.map((booking) => (
                <li key={booking.id} className="flex justify-between">
                  <span>{booking.reference}</span>
                  <span>{bookingStatusLabel(booking.status)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-3xl border border-emerald-800 p-6">
          <div className="flex justify-between">
            <h2 className="font-serif text-2xl">Saved itineraries</h2>
            <Link to="/my-trips" className="text-sm text-gold-400">View all</Link>
          </div>
          {trips.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-100/70">Generate a plan, then save it.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {trips.slice(0, 4).map((trip) => (
                <li key={trip.id}>
                  <Link to={`/my-trips/${trip.id}`} className="flex justify-between">
                    <span>{trip.title}</span>
                    <span className="text-emerald-100/60">{formatDate(trip.startDate)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-3xl border border-emerald-800 p-6">
          <h2 className="font-serif text-2xl">Favorite destinations</h2>
          {favorites.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-100/70">Tap the heart on a destination to keep it here.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {favorites.map((favorite) => (
                <li key={favorite.id}>
                  <Link to={`/destinations/${favorite.destinationId}`}>{favorite.name}</Link>
                  <span className="ml-2 text-emerald-100/50">{favorite.region}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {bookings[0] ? (
        <p className="mt-8 text-sm text-emerald-100/60">
          Latest reservation {bookings[0].reference} · {formatMoney(bookings[0].totalAmount, bookings[0].currencyCode)}
        </p>
      ) : null}
    </div>
  )
}
