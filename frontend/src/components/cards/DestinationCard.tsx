import { Heart, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DestinationListItem } from '../../api/types'
import { imageForSlug } from '../../lib/images'

interface Props {
  destination: DestinationListItem
  onFavorite?: (destination: DestinationListItem) => void
  favoriteBusy?: boolean
}

export function DestinationCard({ destination, onFavorite, favoriteBusy }: Props) {
  return (
    <article className="overflow-hidden rounded-3xl border border-emerald-800/80 bg-emerald-900/40 shadow-lg shadow-black/20">
      <Link to={`/destinations/${destination.id}`} className="block">
        <img
          src={imageForSlug(destination.slug)}
          alt=""
          className="h-52 w-full object-cover"
          onError={(event) => {
            event.currentTarget.src = `https://picsum.photos/seed/${destination.slug}/1600/1000`
          }}
        />
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-gold-400">
              <MapPin className="h-3.5 w-3.5" /> {destination.region}
            </p>
            <h3 className="mt-1 font-serif text-2xl">
              <Link to={`/destinations/${destination.id}`}>{destination.name}</Link>
            </h3>
          </div>
          {onFavorite ? (
            <button
              type="button"
              aria-label={destination.isFavorite ? 'Remove favorite' : 'Save destination'}
              disabled={favoriteBusy}
              onClick={() => onFavorite(destination)}
              className="rounded-full border border-emerald-700 p-2 hover:border-gold-400"
            >
              <Heart className={`h-4 w-4 ${destination.isFavorite ? 'fill-gold-400 text-gold-400' : ''}`} />
            </button>
          ) : null}
        </div>
        <p className="mt-3 line-clamp-3 text-sm text-emerald-100/75">{destination.summary}</p>
      </div>
    </article>
  )
}
