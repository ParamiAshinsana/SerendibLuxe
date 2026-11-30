import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

export function Footer() {
  const { user } = useAuth()
  return (
    <footer className="mt-auto border-t border-emerald-800/70 bg-emerald-950">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4">
        <div>
          <p className="font-serif text-xl text-gold-400">SerendibLuxe</p>
          <p className="mt-3 text-sm leading-relaxed text-emerald-100/70">
            Luxury itineraries for Sri Lanka, planned with an AI concierge and confirmed by our core booking API.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Explore</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-emerald-100/80">
            <Link to="/destinations">Destinations</Link>
            <Link to="/packages">Packages</Link>
            <Link to="/plan-trip">Plan a trip</Link>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Travelers</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-emerald-100/80">
            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/my-trips">My trips</Link>
                <Link to="/bookings">Bookings</Link>
                <Link to="/profile">Profile</Link>
              </>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/register">Create account</Link>
                <Link to="/dashboard">Dashboard</Link>
              </>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Atelier</p>
          <p className="mt-3 text-sm text-emerald-100/70">
            Colombo · Kandy · Galle Fort
            <br />
            Prices confirmed in LKR. Payment sandbox is not live.
          </p>
        </div>
      </div>
    </footer>
  )
}
