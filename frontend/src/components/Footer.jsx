import { Link } from 'react-router-dom'

const footerLinks = [
  {
    title: 'Resources',
    links: [
      { label: 'Lecture Halls', to: '/resources' },
      { label: 'Projectors', to: '/resources' },
      { label: 'Cameras', to: '/resources' },
      { label: 'Furniture', to: '/resources' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'How It Works', to: '/home' },
      { label: 'Reservations', to: '/reservations' },
      { label: 'Support', to: '/home' },
      { label: 'FAQ', to: '/home' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', to: '/login' },
      { label: 'Sign Up', to: '/signup' },
      { label: 'Dashboard', to: '/home' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-primary/5 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/home" className="inline-block">
              <span className="text-2xl font-extrabold text-primary tracking-tight">
                Campus<span className="text-accent-orange">OPS</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-primary/40 leading-relaxed max-w-xs">
              Smart campus resource management. Reserve lecture halls, projectors, and more.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <span className="inline-block w-2 h-2 rounded-full bg-accent-orange animate-pulse" />
              <span className="text-xs text-primary/30 font-mono">System Online</span>
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="text-xs font-semibold text-primary/60 uppercase tracking-wider mb-4">{group.title}</h4>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-primary/40 hover:text-accent-orange transition-colors duration-200">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-primary/25 font-mono tracking-wider">
            <span className="text-accent-orange/40">&#9679;</span> campus-ops v2.0 &mdash; encrypted &amp; secure
          </p>
          <p className="text-[11px] text-primary/20">
            &copy; {new Date().getFullYear()} CampusOPS. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
