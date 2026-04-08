import { Link } from 'react-router-dom'
import booksImg from '../assets/categories/books.png'
import cameraImg from '../assets/categories/camera.webp'
import chairImg from '../assets/categories/chair.webp'
import computerImg from '../assets/categories/computer.png'
import labImg from '../assets/categories/lab.webp'
import sportsImg from '../assets/categories/sports.webp'

const resources = [
  {
    name: 'Lecture Halls',
    description: 'Book auditoriums and lecture rooms for classes, seminars, and events.',
    available: 12,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z" />
      </svg>
    ),
  },
  {
    name: 'Projectors',
    description: 'Reserve multimedia projectors for presentations and lectures.',
    available: 24,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    ),
  },
  {
    name: 'Cameras',
    description: 'Borrow DSLR and video cameras for academic projects and events.',
    available: 8,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
      </svg>
    ),
  },
  {
    name: 'Chairs & Furniture',
    description: 'Request extra seating and furniture for events and workshops.',
    available: 150,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
      </svg>
    ),
  },
  {
    name: 'Lab Equipment',
    description: 'Access microscopes, oscilloscopes, and specialized lab gear.',
    available: 35,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
  },
  {
    name: 'Whiteboards',
    description: 'Reserve portable whiteboards for brainstorming and group study.',
    available: 18,
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125Z" />
      </svg>
    ),
  },
]

const steps = [
  { step: '01', title: 'Browse Resources', desc: 'Explore available campus resources by category and check real-time availability.' },
  { step: '02', title: 'Make a Reservation', desc: 'Pick your date, time, and duration. Confirm your booking in seconds.' },
  { step: '03', title: 'Collect & Return', desc: 'Pick up your reserved item and return it when you\'re done. Simple.' },
]

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-20 sm:py-28 lg:py-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-stretch gap-8">
          <div className="max-w-3xl flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/15 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-orange animate-pulse" />
              <span className="text-xs text-primary/70 font-medium tracking-wide">Campus Resource Management</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-[1.1]">
              Reserve Campus
              <br />
              Resources <span className="text-accent-orange">Instantly</span>
            </h1>
            <p className="mt-6 text-lg text-primary/45 leading-relaxed max-w-xl">
              Book lecture halls, projectors, cameras, and equipment in just a few clicks. Smart scheduling for a smarter campus.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/login"
                className="btn-primary px-7 py-3.5 bg-primary text-white font-bold rounded-2xl text-sm tracking-wide relative z-10"
              >
                Login to Reserve Yours Now
              </Link>
              <Link
                to="/resources"
                className="px-7 py-3.5 text-sm font-semibold text-primary/60 border border-primary/15 rounded-2xl hover:border-accent-orange/40 hover:text-primary transition-all duration-200"
              >
                Browse Resources
              </Link>
            </div>
          </div>
          {/* Category Images - right side */}
          <div className="hidden lg:flex flex-col flex-1 items-end justify-center relative min-h-[340px]">
            <img src={booksImg} alt="Lecture Halls" className="w-42 h-42 absolute top-0 right-15 rotate-6" style={{zIndex:2}} />
            <img src={computerImg} alt="Computer Labs" className="w-39 h-39 absolute top-34 -right-14 -rotate-12" style={{zIndex:3}} />
            <img src={cameraImg} alt="AV Equipment" className="w-34 h-34 absolute top-40 right-24 rotate-3" style={{zIndex:1}} />
            <img src={labImg} alt="Lab Equipment" className="w-38 h-38 absolute top-10 right-52 -rotate-3" style={{zIndex:2}} />
            <img src={chairImg} alt="Furniture" className="w-50 h-50 absolute top-72 right-10 rotate-12" style={{zIndex:1}} />
            <img src={sportsImg} alt="Sports" className="w-75 h-48 absolute top-50 right-40 -rotate-6" style={{zIndex:2}} />
          </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              Campus <span className="text-accent-orange">Resources</span>
            </h2>
            <p className="mt-3 text-primary/40 max-w-lg mx-auto">
              Everything you need, available on demand. Reserve equipment and spaces for your academic needs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((r) => (
              <Link
                to="/resources"
                key={r.name}
                className="card-glass rounded-2xl p-6 group hover:border-accent-orange/25 transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-primary/5 text-primary border border-primary/10 group-hover:bg-accent-orange/10 group-hover:border-accent-orange/20 transition-all duration-300">
                    {r.icon}
                  </div>
                  <span className="text-xs font-mono text-accent-orange/70 bg-accent-orange/5 px-2.5 py-1 rounded-lg">
                    {r.available} avail
                  </span>
                </div>
                <h3 className="text-lg font-bold text-primary mb-1.5 group-hover:text-accent-orange transition-colors duration-200">
                  {r.name}
                </h3>
                <p className="text-sm text-primary/40 leading-relaxed">{r.description}</p>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-accent-orange/60 group-hover:text-accent-orange transition-colors">
                  Reserve now
                  <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 sm:py-28 border-t border-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              How It <span className="text-accent-orange">Works</span>
            </h2>
            <p className="mt-3 text-primary/40 max-w-lg mx-auto">
              Three simple steps to get the resources you need.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="relative">
                <span className="text-6xl font-black text-accent-orange/10">{step}</span>
                <h3 className="text-xl font-bold text-primary mt-2 mb-2">{title}</h3>
                <p className="text-sm text-primary/40 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-glass rounded-3xl p-10 sm:p-14 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              Ready to get <span className="text-accent-orange">started</span>?
            </h2>
            <p className="mt-4 text-primary/40 max-w-md mx-auto">
              Join thousands of students already using CampusOPS to manage their campus resources.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/login"
                className="btn-primary px-8 py-3.5 bg-primary text-white font-bold rounded-2xl text-sm tracking-wide relative z-10"
              >
                Get Access via Student ID
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
