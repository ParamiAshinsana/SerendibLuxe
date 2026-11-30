import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { bookingService } from '../api/bookingService'
import type { Booking } from '../api/types'
import { ErrorBanner, PageSpinner, WarningBanner } from '../components/ui/Status'
import { bookingStatusLabel, formatDate, formatMoney } from '../lib/format'

export function BookingDetailPage() {
  const { id } = useParams()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  async function load() {
    if (!id) return
    setLoading(true)
    try {
      setBooking(await bookingService.getById(id))
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Booking not found.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [id])

  async function cancel() {
    if (!id || !window.confirm('Cancel this booking? Payment is not collected in this release, but the reservation will be marked cancelled.')) {
      return
    }
    setCancelling(true)
    setError(null)
    try {
      setBooking(await bookingService.cancel(id))
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to cancel this booking.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <PageSpinner />
  if (!booking) {
    return <div className="mx-auto max-w-3xl px-5 py-16"><ErrorBanner message={error ?? 'Booking not found.'} /></div>
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">{booking.reference}</p>
      <h1 className="mt-2 font-serif text-5xl">{booking.packageName ?? booking.itineraryTitle ?? 'Reservation'}</h1>
      <p className="mt-4 text-lg text-gold-400">{bookingStatusLabel(booking.status)}</p>
      <dl className="mt-8 grid gap-4 text-sm md:grid-cols-2">
        <div><dt className="text-emerald-100/60">Amount</dt><dd>{formatMoney(booking.totalAmount, booking.currencyCode)}</dd></div>
        <div><dt className="text-emerald-100/60">Guests</dt><dd>{booking.guestCount}</dd></div>
        <div><dt className="text-emerald-100/60">Travel date</dt><dd>{formatDate(booking.travelStartDate)}</dd></div>
        <div><dt className="text-emerald-100/60">Notes</dt><dd>{booking.notes ?? '—'}</dd></div>
      </dl>
      {booking.status === 'PendingPayment' ? (
        <div className="mt-8">
          <WarningBanner>
            Payment is not connected. This reservation stays awaiting payment until a payment gateway is integrated.
          </WarningBanner>
        </div>
      ) : null}
      {error ? <div className="mt-4"><ErrorBanner message={error} /></div> : null}
      {booking.status !== 'Cancelled' && booking.status !== 'Completed' ? (
        <button
          type="button"
          disabled={cancelling}
          onClick={() => void cancel()}
          className="mt-8 rounded-full border border-red-400/50 px-5 py-2 text-red-200"
        >
          {cancelling ? 'Cancelling…' : 'Cancel booking'}
        </button>
      ) : null}
    </div>
  )
}
