import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { destinationService } from '../api/destinationService'
import { packageService } from '../api/packageService'
import type { DestinationListItem, TravelPackage } from '../api/types'
import { DestinationCard } from '../components/cards/DestinationCard'
import { PackageCard } from '../components/cards/PackageCard'
import { ErrorBanner, PageSpinner } from '../components/ui/Status'
import { heroImage } from '../lib/images'

const reasons = [
  {
    title: 'AI concierge, human confirmation',
    body: 'LangGraph drafts a journey. SerendibLuxe validates catalog, pricing, and bookings on the core API.',
  },
  {
    title: 'Island-wide luxury pacing',
    body: 'Cultural triangle, tea country, and the southern coast sequenced with rest days in mind.',
  },
  {
    title: 'Transparent estimates',
    body: 'AI never invents a final price. Package rates and booking totals come from the backend only.',
  },
]

export function HomePage() {
  const [destinations, setDestinations] = useState<DestinationListItem[]>([])
  const [packages, setPackages] = useState<TravelPackage[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([destinationService.list(), packageService.list()])
      .then(([nextDestinations, nextPackages]) => {
        if (!active) return
        setDestinations(nextDestinations.slice(0, 3))
        setPackages(nextPackages.slice(0, 3))
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.detail : 'Unable to load featured travel.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-emerald-950/80 to-emerald-950" />
        <div className="relative mx-auto max-w-6xl px-5 py-24 md:py-32">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.22em] text-gold-400">Luxury travel · Sri Lanka</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
              An intelligent atelier for Ceylon journeys.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-emerald-100/85">
              Tell SerendibLuxe your dates, budget, and curiosities. Refine a living itinerary from Ella&apos;s hills to
              Galle Fort before anything is confirmed.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/plan-trip" className="rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-emerald-950">
                Start planning
              </Link>
              <Link
                to="/destinations"
                className="rounded-full border border-emerald-400/40 px-6 py-3 text-sm hover:border-white"
              >
                Explore destinations
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Catalog</p>
            <h2 className="mt-2 font-serif text-4xl">Featured destinations</h2>
          </div>
          <Link to="/destinations" className="text-sm text-gold-400">
            View all
          </Link>
        </div>
        {loading ? <PageSpinner label="Loading destinations" /> : null}
        {error ? <div className="mt-6"><ErrorBanner message={error} /></div> : null}
        {!loading && !error ? (
          destinations.length === 0 ? (
            <p className="mt-8 text-emerald-100/70">No published destinations yet. Start MySQL and restart the API to seed the catalog.</p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {destinations.map((destination) => (
                <DestinationCard key={destination.id} destination={destination} />
              ))}
            </div>
          )
        ) : null}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Signatures</p>
            <h2 className="mt-2 font-serif text-4xl">Travel packages</h2>
          </div>
          <Link to="/packages" className="text-sm text-gold-400">
            View all
          </Link>
        </div>
        {!loading && packages.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {packages.map((item) => (
              <PackageCard key={item.id} travelPackage={item} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="border-y border-emerald-800/70 bg-emerald-900/30">
        <div className="mx-auto max-w-6xl px-5 py-16 md:grid md:grid-cols-2 md:gap-12">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Concierge</p>
            <h2 className="mt-2 font-serif text-4xl">A multi-agent planner that never books for you</h2>
          </div>
          <p className="mt-4 text-emerald-100/80 md:mt-8">
            Preferences, routing, and budget review run in the AI service. The ASP.NET API remains the source of truth
            for inventory and confirmation. If the assistant is unavailable, you will see an explicit fallback draft.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Island experiences</p>
        <h2 className="mt-2 font-serif text-4xl">Sri Lankan travel, paced for luxury</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { title: 'Cultural triangle', body: 'Sigiriya, Dambulla, and Kandy sequenced with rest hours, not a checklist.' },
            { title: 'Tea country', body: 'Train windows, bungalow evenings, and cool air above Nuwara Eliya and Ella.' },
            { title: 'Southern coast', body: 'Galle Fort walks, villa breakfasts, and unhurried days on the Indian Ocean.' },
          ].map((experience) => (
            <article key={experience.title} className="rounded-2xl border border-emerald-800 bg-emerald-900/30 p-6">
              <h3 className="font-serif text-2xl text-gold-400">{experience.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100/75">{experience.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-serif text-4xl">Why SerendibLuxe</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reasons.map((reason) => (
            <article key={reason.title} className="rounded-2xl border border-emerald-800 bg-emerald-900/30 p-6">
              <h3 className="font-serif text-2xl text-gold-400">{reason.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-emerald-100/75">{reason.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
