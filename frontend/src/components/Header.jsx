import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const navLinks = [
  { to: '/home', label: 'Home' },
  { to: '/resources', label: 'Resources' },
  { to: '/reservations', label: 'Reservation Calendar' },
  { to: '/report-incident', label: 'Report Issue' },
]

export default function Header() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-primary/5 bg-white/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/home" className="flex items-center gap-2 group">
            <span className="text-2xl font-extrabold text-primary tracking-tight">
              Campus<span className="text-accent-orange group-hover:drop-shadow-[0_0_8px_rgba(255,115,0,0.4)] transition-all duration-300">OPS</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  pathname === to
                    ? 'text-accent-orange bg-accent-orange/8'
                    : 'text-primary/50 hover:text-primary hover:bg-primary/5'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden md:inline-flex px-5 py-2 text-sm font-semibold text-primary border border-primary/20 rounded-xl hover:bg-primary/5 hover:border-primary/40 transition-all duration-200"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="hidden md:inline-flex btn-primary px-5 py-2 bg-primary text-white text-sm font-bold rounded-xl relative z-10"
            >
              Get Started
            </Link>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-primary/50 hover:text-primary transition-colors"
            >
              {mobileOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-primary/5 bg-white/95 backdrop-blur-xl">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  pathname === to
                    ? 'text-accent-orange bg-accent-orange/8'
                    : 'text-primary/50 hover:text-primary hover:bg-primary/5'
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2.5 text-center text-sm font-semibold text-primary border border-primary/20 rounded-xl">Sign In</Link>
              <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-primary px-4 py-2.5 text-center bg-primary text-white text-sm font-bold rounded-xl relative z-10">Get Started</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
