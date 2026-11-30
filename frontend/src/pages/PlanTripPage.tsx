import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { destinationService } from '../api/destinationService'
import { itineraryService } from '../api/itineraryService'
import type { DestinationListItem, ItineraryPlanResponse } from '../api/types'
import { PlanTimeline } from '../components/itinerary/ItineraryTimeline'
import { ErrorBanner, PageSpinner, WarningBanner } from '../components/ui/Status'
import { useAuth } from '../auth/AuthContext'
import { daysBetween, formatMoney, isFallbackPlan } from '../lib/format'

const INTERESTS = ['culture', 'nature', 'tea country', 'wildlife', 'coast', 'wellness', 'temples', 'cuisine']
const STYLES = ['Slow luxury', 'Classic circuit', 'Romantic escape', 'Family pacing']

export function PlanTripPage() {
  const { user } = useAuth()
  const [destinations, setDestinations] = useState<DestinationListItem[]>([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [budget, setBudget] = useState('250000')
  const [currency, setCurrency] = useState('LKR')
  const [groupSize, setGroupSize] = useState(2)
  const [selectedPlaces, setSelectedPlaces] = useState<string[]>([])
  const [interests, setInterests] = useState<string[]>(['culture', 'nature'])
  const [style, setStyle] = useState(STYLES[0])
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [savingError, setSavingError] = useState<string | null>(null)
  const [planning, setPlanning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [plan, setPlan] = useState<ItineraryPlanResponse | null>(null)

  useEffect(() => {
    destinationService.list().then(setDestinations).catch(() => {
      setDestinations([])
    })
  }, [])

  const durationDays = useMemo(() => {
    if (!startDate || !endDate) return 3
    return daysBetween(startDate, endDate)
  }, [startDate, endDate])

  function toggleValue(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  async function onPlan(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSavedId(null)
    if (!notes.trim() && selectedPlaces.length === 0) {
      setError('Add a short brief or choose at least one preferred destination.')
      return
    }
    if (startDate && endDate && endDate < startDate) {
      setError('End date cannot be earlier than the start date.')
      return
    }
    setPlanning(true)
    try {
      const userMessage = [
        notes.trim() || 'Design a luxurious Sri Lanka journey.',
        `Travel style: ${style}.`,
        `Group of ${groupSize}.`,
      ].join(' ')
      const result = await itineraryService.plan({
        userMessage,
        budgetAmount: budget ? Number(budget) : null,
        currencyCode: currency,
        durationDays,
        startDate: startDate || null,
        preferredDestinations: selectedPlaces,
        interests,
        groupSize,
      })
      setPlan(result)
    } catch (err) {
      setPlan(null)
      setError(err instanceof ApiError ? err.detail : 'Planning failed.')
    } finally {
      setPlanning(false)
    }
  }

  async function savePlan() {
    if (!plan || !user) return
    setSavingError(null)
    setSaving(true)
    try {
      const saved = await itineraryService.save({
        title: plan.title,
        startDate: startDate || null,
        endDate: endDate || null,
        budgetAmount: budget ? Number(budget) : plan.estimatedTotal,
        currencyCode: plan.currencyCode || currency,
        plan,
      })
      setSavedId(saved.id)
    } catch (err) {
      setSavingError(err instanceof ApiError ? err.detail : 'Unable to save this itinerary.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Concierge</p>
      <h1 className="mt-2 font-serif text-5xl">Plan a Ceylon journey</h1>
      <p className="mt-3 max-w-2xl text-emerald-100/75">
        This form posts to the backend planning API. The frontend does not invent itineraries.
      </p>

      <form onSubmit={onPlan} className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4 rounded-3xl border border-emerald-800 bg-emerald-900/30 p-6">
          {error ? <ErrorBanner message={error} /> : null}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">Start date
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2" />
            </label>
            <label className="text-sm">End date
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2" />
            </label>
            <label className="text-sm">Budget
              <input type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2" />
            </label>
            <label className="text-sm">Currency
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2">
                <option value="LKR">LKR</option>
                <option value="USD">USD</option>
              </select>
            </label>
            <label className="text-sm">Group size
              <input type="number" min={1} max={50} value={groupSize} onChange={(e) => setGroupSize(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2" />
            </label>
            <label className="text-sm">Travel style
              <select value={style} onChange={(e) => setStyle(e.target.value)} className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2">
                {STYLES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <fieldset>
            <legend className="text-sm">Preferred destinations</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {destinations.map((destination) => (
                <button
                  type="button"
                  key={destination.id}
                  onClick={() => toggleValue(selectedPlaces, destination.name, setSelectedPlaces)}
                  aria-pressed={selectedPlaces.includes(destination.name)}
                  className={`rounded-full px-3 py-1 text-sm ${selectedPlaces.includes(destination.name) ? 'bg-gold-400 text-emerald-950' : 'border border-emerald-700'}`}
                >
                  {destination.name}
                </button>
              ))}
              {destinations.length === 0 ? (
                <p className="text-sm text-emerald-100/60">Catalog unavailable. You can still describe the trip below.</p>
              ) : null}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm">Interests</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  onClick={() => toggleValue(interests, interest, setInterests)}
                  className={`rounded-full px-3 py-1 text-sm ${interests.includes(interest) ? 'bg-gold-400 text-emerald-950' : 'border border-emerald-700'}`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm">Additional requirements
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-emerald-700 bg-emerald-950 px-3 py-2"
              placeholder="Private rail seats, no early starts, villa with a pool..."
            />
          </label>
          <button type="submit" disabled={planning} className="rounded-full bg-gold-400 px-6 py-3 font-semibold text-emerald-950 disabled:opacity-60">
            {planning ? 'Composing itinerary…' : 'Generate itinerary'}
          </button>
        </div>

        <aside className="rounded-3xl border border-emerald-800 bg-emerald-900/20 p-6">
          {planning ? <PageSpinner label="The concierge is drafting your days" /> : null}
          {!planning && plan ? (
            <div className="space-y-4">
              {isFallbackPlan(plan.source) ? (
                <WarningBanner>
                  This is a fallback draft from the backend (source: {plan.source}). The AI service was unavailable or returned a stub.
                </WarningBanner>
              ) : null}
              <h2 className="font-serif text-3xl">{plan.title}</h2>
              <p className="text-sm text-gold-400">
                {plan.estimatedTotal != null ? formatMoney(plan.estimatedTotal, plan.currencyCode) : 'Estimate pending confirmation'}
              </p>
              {plan.warnings.length > 0 ? (
                <ul className="list-disc pl-5 text-sm text-emerald-100/70">
                  {plan.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              ) : null}
              <PlanTimeline days={plan.days} />
              {user ? (
                <button type="button" disabled={saving} onClick={() => void savePlan()} className="rounded-full border border-gold-400 px-5 py-2 text-gold-400">
                  {saving ? 'Saving…' : 'Save this itinerary'}
                </button>
              ) : (
                <Link to="/login" className="inline-block text-sm text-gold-400">Sign in to save this draft</Link>
              )}
              {savingError ? <ErrorBanner message={savingError} /> : null}
              {savedId ? (
                <p className="text-sm">
                  Saved. <Link className="text-gold-400" to={`/my-trips/${savedId}`}>Open trip</Link>
                </p>
              ) : null}
            </div>
          ) : null}
          {!planning && !plan ? (
            <p className="text-emerald-100/70">Your structured itinerary will appear here after the backend responds.</p>
          ) : null}
        </aside>
      </form>
    </div>
  )
}
