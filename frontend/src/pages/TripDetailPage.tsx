import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { itineraryService } from '../api/itineraryService'
import type { SavedItineraryDetail } from '../api/types'
import { SavedItemsTimeline } from '../components/itinerary/ItineraryTimeline'
import { ErrorBanner, PageSpinner } from '../components/ui/Status'
import { formatMoney } from '../lib/format'

export function TripDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [trip, setTrip] = useState<SavedItineraryDetail | null>(null)
  const [title, setTitle] = useState('')
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const detail = await itineraryService.getById(id)
      setTrip(detail)
      setTitle(detail.title)
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Trip not found.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [id])

  async function onSave(event: FormEvent) {
    event.preventDefault()
    if (!trip || !id) return
    setSaving(true)
    setError(null)
    try {
      const updated = await itineraryService.update(id, {
        title,
        startDate: trip.startDate,
        endDate: trip.endDate,
        budgetAmount: trip.budgetAmount,
        currencyCode: trip.currencyCode,
        items: trip.items.map((item) => ({
          id: item.id,
          dayNumber: item.dayNumber,
          sortOrder: item.sortOrder,
          title: item.title,
          notes: item.notes,
          estimatedCost: item.estimatedCost,
          currencyCode: item.currencyCode,
          destinationId: null,
        })),
      })
      setTrip(updated)
      setEditing(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to update this trip.')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!id || !window.confirm('Delete this saved itinerary?')) return
    try {
      await itineraryService.remove(id)
      navigate('/my-trips')
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to delete this trip.')
    }
  }

  if (loading) return <PageSpinner />
  if (error && !trip) {
    return <div className="mx-auto max-w-3xl px-5 py-16"><ErrorBanner message={error} /></div>
  }
  if (!trip) return null

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      {editing ? (
        <form onSubmit={onSave} className="space-y-4">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-xl border border-emerald-700 bg-emerald-950 px-4 py-3 font-serif text-3xl"
          />
          <button type="submit" disabled={saving} className="rounded-full bg-gold-400 px-5 py-2 text-emerald-950">
            Save title
          </button>
        </form>
      ) : (
        <h1 className="font-serif text-5xl">{trip.title}</h1>
      )}
      <p className="mt-3 text-gold-400">{formatMoney(trip.budgetAmount, trip.currencyCode)}</p>
      {error ? <div className="mt-4"><ErrorBanner message={error} /></div> : null}
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <button type="button" onClick={() => setEditing((value) => !value)} className="rounded-full border border-emerald-600 px-4 py-2">
          {editing ? 'Cancel edit' : 'Edit title'}
        </button>
        <Link to={`/bookings/new?itineraryId=${trip.id}`} className="rounded-full bg-gold-400 px-4 py-2 text-emerald-950">
          Request booking
        </Link>
        <button type="button" onClick={() => void onDelete()} className="rounded-full border border-red-400/40 px-4 py-2 text-red-200">
          Delete
        </button>
      </div>
      <div className="mt-10">
        <SavedItemsTimeline items={trip.items} />
      </div>
    </div>
  )
}
