import type { ItineraryDayPlan, SavedItineraryItem } from '../../api/types'
import { formatMoney } from '../../lib/format'

export function PlanTimeline({ days }: { days: ItineraryDayPlan[] }) {
  if (days.length === 0) {
    return <p className="text-sm text-emerald-100/70">No days were returned for this draft.</p>
  }

  return (
    <div className="space-y-6">
      {days.map((day) => (
        <section key={day.dayNumber} className="rounded-2xl border border-emerald-800 bg-emerald-900/30 p-5">
          <h3 className="text-sm uppercase tracking-[0.18em] text-gold-400">Day {day.dayNumber}</h3>
          <ul className="mt-4 space-y-4">
            {day.activities.map((activity, index) => (
              <li key={`${day.dayNumber}-${index}`}>
                <p className="font-medium">{activity.title}</p>
                {activity.destinationSlug ? (
                  <p className="text-xs uppercase tracking-wide text-emerald-200/70">{activity.destinationSlug}</p>
                ) : null}
                {activity.notes ? <p className="mt-1 text-sm text-emerald-100/75">{activity.notes}</p> : null}
                {activity.estimatedCost != null ? (
                  <p className="mt-1 text-sm text-gold-400">
                    {formatMoney(activity.estimatedCost, activity.currencyCode ?? 'LKR')}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function SavedItemsTimeline({ items }: { items: SavedItineraryItem[] }) {
  const days = [...new Set(items.map((item) => item.dayNumber))].sort((a, b) => a - b)

  if (items.length === 0) {
    return <p className="text-sm text-emerald-100/70">This saved trip has no activities yet.</p>
  }

  return (
    <div className="space-y-6">
      {days.map((dayNumber) => (
        <section key={dayNumber} className="rounded-2xl border border-emerald-800 bg-emerald-900/30 p-5">
          <h3 className="text-sm uppercase tracking-[0.18em] text-gold-400">Day {dayNumber}</h3>
          <ul className="mt-4 space-y-4">
            {items
              .filter((item) => item.dayNumber === dayNumber)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((item) => (
                <li key={item.id}>
                  <p className="font-medium">{item.title}</p>
                  {item.destinationName ? (
                    <p className="text-xs uppercase tracking-wide text-emerald-200/70">{item.destinationName}</p>
                  ) : null}
                  {item.notes ? <p className="mt-1 text-sm text-emerald-100/75">{item.notes}</p> : null}
                  {item.estimatedCost != null ? (
                    <p className="mt-1 text-sm text-gold-400">
                      {formatMoney(item.estimatedCost, item.currencyCode ?? 'LKR')}
                    </p>
                  ) : null}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
