import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx';

const navLinks = [
  { to: '/home', label: 'Home' },
  { to: '/resources', label: 'Resources' },
  { to: '/reservations', label: 'Reservation Calendar' },
  { to: '/incidents', label: 'My Incidents' },
]
function Header() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const confirmLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    setShowLogoutConfirm(false);
    navigate('/login');
  };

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
          <div className="flex items-center gap-3 relative">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-primary border border-primary/15 bg-white hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 focus:outline-none shadow-sm group"
                >
                  {/* Avatar */}
                  <span className="w-8 h-8 rounded-full bg-linear-to-br from-accent-orange to-primary flex items-center justify-center text-white text-sm font-bold uppercase shadow-sm shrink-0">
                    {(user.fullName || user.name || user.studentEmail || '?')[0].toUpperCase()}
                  </span>
                  <span className="hidden sm:inline-block max-w-30 truncate text-primary/80">{user.fullName || user.name || user.studentEmail}</span>
                  <svg className={`w-3.5 h-3.5 text-primary/40 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-primary/8 rounded-2xl shadow-xl z-50 overflow-hidden">
                    {/* User info header */}
                    <div className="px-4 py-3.5 bg-linear-to-br from-primary/5 to-accent-orange/5 border-b border-primary/8">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-linear-to-br from-accent-orange to-primary flex items-center justify-center text-white text-base font-bold uppercase shadow shrink-0">
                          {(user.fullName || user.name || user.studentEmail || '?')[0].toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-primary text-sm truncate">{user.fullName || user.name}</div>
                          <div className="text-xs text-primary/40 truncate">{user.studentEmail}</div>
                        </div>
                      </div>
                    </div>
                    {/* Menu items */}
                    <div className="py-1.5">
                      <button
                        onClick={() => { setDropdownOpen(false); navigate('/profile'); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-primary/70 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <svg className="w-4 h-4 text-primary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>
                        My Profile
                      </button>
                      <button
                        onClick={() => { setDropdownOpen(false); navigate('/reservations'); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-primary/70 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <svg className="w-4 h-4 text-primary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
                        My Reservations
                      </button>
                      <button
                        onClick={() => { setDropdownOpen(false); navigate('/incidents'); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-primary/70 hover:text-primary hover:bg-primary/5 transition-colors"
                      >
                        <svg className="w-4 h-4 text-primary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                        My Incidents
                      </button>
                    </div>
                    <div className="border-t border-primary/8 py-1.5">
                      <button
                        onClick={() => setShowLogoutConfirm(true)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" /></svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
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
              </>
            )}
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
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 bg-linear-to-r from-primary/5 to-accent-orange/5 rounded-xl">
                    <span className="w-9 h-9 rounded-full bg-linear-to-br from-accent-orange to-primary flex items-center justify-center text-white text-sm font-bold uppercase shadow shrink-0">
                      {(user.fullName || user.name || user.studentEmail || '?')[0].toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-primary text-sm truncate">{user.fullName || user.name}</div>
                      <div className="text-xs text-primary/40 truncate">{user.studentEmail}</div>
                    </div>
                  </div>
                  <button onClick={() => { setMobileOpen(false); navigate('/profile'); }} className="w-full text-left px-4 py-2.5 text-sm text-primary/70 hover:text-primary hover:bg-primary/5 rounded-xl transition-colors">My Profile</button>
                  <button onClick={() => setShowLogoutConfirm(true)} className="px-4 py-2.5 text-center text-sm font-semibold text-red-500 border border-red-200 rounded-xl hover:bg-red-50 transition-colors">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2.5 text-center text-sm font-semibold text-primary border border-primary/20 rounded-xl">Sign In</Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-primary px-4 py-2.5 text-center bg-primary text-white text-sm font-bold rounded-xl relative z-10">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showLogoutConfirm && createPortal(
        <div className="fixed inset-0 z-300 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xl" onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4 border-b border-primary/8">
              <h2 className="text-lg font-bold text-primary">Confirm Sign Out</h2>
              <p className="text-sm text-primary/50 mt-1">Are you sure you want to sign out from this account?</p>
            </div>
            <div className="px-6 py-5 flex gap-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-light-border text-primary/70 text-sm font-semibold hover:bg-light-input/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}

export default Header;
