import { useState } from 'react'
import { Link } from 'react-router-dom'

const categoryOptions = [
  'All Categories',
  'Bookings',
]

const sampleReservations = []

const statusColor = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
}

const categoryColor = {
  'Lecture Halls & Rooms': 'bg-blue-500',
  'Computer Labs': 'bg-purple-500',
  'AV & Multimedia Equipment': 'bg-orange-500',
  'Lab Equipment': 'bg-cyan-500',
  'Furniture & Supplies': 'bg-amber-500',
  'Sports & Recreation': 'bg-green-500',
}

const hours = Array.from({ length: 13 }, (_, i) => i + 7) // 7AM to 7PM

function getDaysOfWeek(baseDate) {
  const d = new Date(baseDate)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return date
  })
}

function formatDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function MyReservations() {
  const [email, setEmail] = useState('')
  const [reservations, setReservations] = useState([])
  const [currentWeek, setCurrentWeek] = useState(new Date('2026-04-08'))
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const weekDays = getDaysOfWeek(currentWeek)

  const loadBookings = async () => {
    if (!email.trim()) {
      setError('Please enter your email to load your bookings.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`http://localhost:8080/api/reservations/email/${encodeURIComponent(email.trim())}`)
      if (!response.ok) {
        const text = await response.text()
        setError(text || 'Unable to load bookings.')
        setReservations([])
      } else {
        const data = await response.json()
        const mapped = data.map((res) => ({
          id: res.bookingId,
          resource: res.resource,
          date: res.date,
          startTime: res.startTime || res.timeSlot?.split(' - ')[0] || '',
          endTime: res.endTime || res.timeSlot?.split(' - ')[1] || '',
          status: res.status || 'Pending',
          purpose: res.purpose || '',
          expectedAttendees: res.expectedAttendees || '-',
          category: 'Bookings',
          building: res.building || 'Campus',
          floor: res.floor || '-',
        }))
        setReservations(mapped)
      }
    } catch (err) {
      setError('Network error while loading bookings.')
      setReservations([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = reservations.filter(
    (r) => selectedCategory === 'All Categories' || r.category === selectedCategory
  )

  const prevWeek = () => {
    const d = new Date(currentWeek)
    d.setDate(d.getDate() - 7)
    setCurrentWeek(d)
  }
  const nextWeek = () => {
    const d = new Date(currentWeek)
    d.setDate(d.getDate() + 7)
    setCurrentWeek(d)
  }
  const goToday = () => setCurrentWeek(new Date('2026-04-08'))

  const weekLabel = `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  // Reservations for calendar view
  const calendarReservations = filtered.filter((r) => {
    const dk = r.date
    return weekDays.some((wd) => formatDateKey(wd) === dk)
  })

  // Stats
  const approvedCount = filtered.filter((r) => r.status === 'Approved').length
  const pendingCount = filtered.filter((r) => r.status === 'Pending').length
  const rejectedCount = filtered.filter((r) => r.status === 'Rejected').length
  const cancelledCount = filtered.filter((r) => r.status === 'Cancelled').length

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            My <span className="text-accent-orange">Reservations</span>
          </h1>
          <p className="mt-2 text-primary/40 max-w-lg">View and manage your resource reservations across all categories.</p>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-2xl border border-primary/5 p-4 mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            <button onClick={prevWeek} className="p-2 rounded-lg border border-primary/10 text-primary/50 hover:text-primary hover:border-primary/30 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
            </button>
            <button onClick={goToday} className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-primary/10 text-primary/60 hover:bg-primary/5 transition-colors">
              Today
            </button>
            <button onClick={nextWeek} className="p-2 rounded-lg border border-primary/10 text-primary/50 hover:text-primary hover:border-primary/30 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
            </button>
            <span className="text-sm font-semibold text-primary ml-2">{weekLabel}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 w-full lg:w-auto">
            <div className="flex gap-3 w-full">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary placeholder-primary/40 focus:outline-none focus:border-primary/30 transition-colors"
              />
              <button
                type="button"
                onClick={loadBookings}
                className="px-4 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load Bookings'}
              </button>
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-primary/10 bg-light-input text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-red-100 bg-red-50 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="rounded-2xl border border-primary/5 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-primary/40">Approved</p>
            <p className="mt-3 text-3xl font-bold text-green-600">{approvedCount}</p>
            <p className="mt-2 text-sm text-primary/60">Confirmed bookings for your email.</p>
          </div>
          <div className="rounded-2xl border border-primary/5 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-primary/40">Pending</p>
            <p className="mt-3 text-3xl font-bold text-amber-600">{pendingCount}</p>
            <p className="mt-2 text-sm text-primary/60">Requests waiting for approval.</p>
          </div>
          <div className="rounded-2xl border border-primary/5 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-primary/40">Rejected</p>
            <p className="mt-3 text-3xl font-bold text-red-600">{rejectedCount}</p>
            <p className="mt-2 text-sm text-primary/60">Requests that were denied.</p>
          </div>
          <div className="rounded-2xl border border-primary/5 bg-white p-4">
            <p className="text-xs font-semibold uppercase text-primary/40">Cancelled</p>
            <p className="mt-3 text-3xl font-bold text-slate-600">{cancelledCount}</p>
            <p className="mt-2 text-sm text-primary/60">Requests you cancelled or were voided.</p>
          </div>
        </div>

        {/* ========== CALENDAR VIEW ========== */}
          <div className="bg-white rounded-2xl border border-primary/5 overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-8 border-b border-primary/5">
              <div className="p-3 text-xs font-semibold text-primary/30 border-r border-primary/5" />
              {weekDays.map((d, i) => {
                const isToday = formatDateKey(d) === '2026-04-08'
                return (
                  <div
                    key={i}
                    className={`p-3 text-center border-r border-primary/5 last:border-r-0 ${isToday ? 'bg-accent-orange/5' : ''}`}
                  >
                    <p className="text-[10px] font-semibold text-primary/30 uppercase">{dayLabels[i]}</p>
                    <p className={`text-lg font-bold mt-0.5 ${isToday ? 'text-accent-orange' : 'text-primary'}`}>
                      {d.getDate()}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Time grid */}
            <div className="relative">
              {hours.map((hour) => (
                <div key={hour} className="grid grid-cols-8 border-b border-primary/5 last:border-b-0" style={{ height: 60 }}>
                  <div className="p-2 text-[10px] font-semibold text-primary/25 border-r border-primary/5 flex items-start justify-end pr-3">
                    {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                  </div>
                  {weekDays.map((d, di) => {
                    const dateKey = formatDateKey(d)
                    const isToday = dateKey === '2026-04-08'
                    const dayReservations = calendarReservations.filter(
                      (r) => r.date === dateKey && parseInt(r.startTime.split(':')[0]) === hour
                    )
                    return (
                      <div
                        key={di}
                        className={`relative border-r border-primary/5 last:border-r-0 ${isToday ? 'bg-accent-orange/[0.02]' : ''}`}
                      >
                        {dayReservations.map((r) => {
                          const startH = parseInt(r.startTime.split(':')[0])
                          const endH = parseInt(r.endTime.split(':')[0])
                          const span = endH - startH
                          return (
                            <div
                              key={r.id}
                              className="absolute inset-x-1 top-1 rounded-lg p-1.5 text-[10px] leading-tight overflow-hidden border cursor-default hover:shadow-md transition-shadow z-10"
                              style={{ height: span * 60 - 8 }}
                              title={`${r.resource}\n${r.startTime} – ${r.endTime}`}
                            >
                              <div className={`absolute inset-0 opacity-15 rounded-lg ${categoryColor[r.category]}`} />
                              <div className="relative z-10">
                                <p className="font-bold text-primary truncate">{r.resource}</p>
                                <p className="text-primary/50 mt-0.5">{r.startTime} – {r.endTime}</p>
                                <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold border ${statusColor[r.status]}`}>
                                  {r.status}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span className="text-xs font-semibold text-primary/30 uppercase tracking-wide">Categories:</span>
          {Object.entries(categoryColor).map(([cat, color]) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? 'All Categories' : cat)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${
                selectedCategory === cat ? 'text-primary font-semibold' : 'text-primary/40 hover:text-primary/60'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
