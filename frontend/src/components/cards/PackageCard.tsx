import { Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TravelPackage } from '../../api/types'
import { formatMoney } from '../../lib/format'
import { imageForName } from '../../lib/images'

export function PackageCard({ travelPackage }: { travelPackage: TravelPackage }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-emerald-800/80 bg-emerald-900/40">
      <Link to={`/packages/${travelPackage.id}`}>
        <img
          src={imageForName(travelPackage.destinationName)}
          alt=""
          className="h-48 w-full object-cover"
          onError={(event) => {
            event.currentTarget.src = `https://picsum.photos/seed/${travelPackage.slug}/1600/1000`
          }}
        />
      </Link>
      <div className="p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-gold-400">
          {travelPackage.destinationName ?? 'Sri Lanka'}
        </p>
        <h3 className="mt-1 font-serif text-2xl">
          <Link to={`/packages/${travelPackage.id}`}>{travelPackage.name}</Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm text-emerald-100/75">{travelPackage.summary}</p>
        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1 text-emerald-100/80">
            <Clock className="h-4 w-4" /> {travelPackage.durationDays} days
          </span>
          <span className="text-gold-400">{formatMoney(travelPackage.basePrice, travelPackage.currencyCode)}</span>
        </div>
      </div>
    </article>
  )
}
