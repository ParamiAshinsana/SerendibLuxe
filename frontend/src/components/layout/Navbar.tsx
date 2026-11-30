import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

const links = [
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Packages' },
  { to: '/plan-trip', label: 'Plan trip' },
]

export function Navbar() {
  const { user, loading, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-800/70 bg-emerald-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="font-serif text-xl tracking-wide text-gold-400">
          SerendibLuxe
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-emerald-100/80 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? 'text-gold-400' : 'transition hover:text-white'
              }
            >
              {link.label}
            </NavLink>
          ))}
          {loading ? null : user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'text-gold-400' : 'hover:text-white')}>
                Dashboard
              </NavLink>
              <button type="button" onClick={logout} className="hover:text-white">
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className="rounded-full border border-gold-400/40 px-4 py-1.5 text-gold-400 hover:bg-gold-400 hover:text-emerald-950">
              Sign in
            </NavLink>
          )}
        </nav>
        <button
          type="button"
          className="md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open ? (
        <div className="space-y-3 border-t border-emerald-800 px-5 py-4 text-sm md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="block" onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          {loading ? null : user ? (
            <>
              <NavLink to="/dashboard" className="block" onClick={() => setOpen(false)}>
                Dashboard
              </NavLink>
              <button
                type="button"
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className="block text-gold-400" onClick={() => setOpen(false)}>
              Sign in
            </NavLink>
          )}
        </div>
      ) : null}
    </header>
  )
}
