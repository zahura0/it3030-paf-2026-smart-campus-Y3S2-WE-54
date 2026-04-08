import { useState } from 'react'
import { Link } from 'react-router-dom'

const categoryOptions = [
  'All Categories',
  'Lecture Halls & Rooms',
  'Computer Labs',
  'AV & Multimedia Equipment',
  'Lab Equipment',
  'Furniture & Supplies',
  'Sports & Recreation',
]

const sampleReservations = [
  { id: 'RES-001', resource: 'Lecture Theater 301', resourceId: 'LH-001', category: 'Lecture Halls & Rooms', date: '2026-04-08', startTime: '08:00', endTime: '10:00', status: 'Active', building: 'Block A', floor: '3rd Floor' },
  { id: 'RES-002', resource: 'Computer Lab 1', resourceId: 'CL-001', category: 'Computer Labs', date: '2026-04-08', startTime: '10:00', endTime: '12:00', status: 'Active', building: 'Block B', floor: '1st Floor' },
  { id: 'RES-003', resource: 'Epson Projector (4K)', resourceId: 'AV-001', category: 'AV & Multimedia Equipment', date: '2026-04-08', startTime: '14:00', endTime: '16:00', status: 'Upcoming', building: 'Equipment Store', floor: '-' },
  { id: 'RES-004', resource: 'Seminar Room 205', resourceId: 'LH-003', category: 'Lecture Halls & Rooms', date: '2026-04-09', startTime: '09:00', endTime: '11:00', status: 'Upcoming', building: 'Block B', floor: '2nd Floor' },
  { id: 'RES-005', resource: 'Arduino Starter Kit', resourceId: 'LE-003', category: 'Lab Equipment', date: '2026-04-09', startTime: '13:00', endTime: '15:00', status: 'Upcoming', building: 'IoT Lab', floor: '2nd Floor' },
  { id: 'RES-006', resource: 'Indoor Badminton Court', resourceId: 'SR-001', category: 'Sports & Recreation', date: '2026-04-10', startTime: '16:00', endTime: '18:00', status: 'Upcoming', building: 'Sports Complex', floor: 'Ground Floor' },
  { id: 'RES-007', resource: 'Conference Hall', resourceId: 'LH-004', category: 'Lecture Halls & Rooms', date: '2026-04-10', startTime: '09:00', endTime: '12:00', status: 'Upcoming', building: 'Block A', floor: 'Ground Floor' },
  { id: 'RES-008', resource: 'Portable Whiteboard', resourceId: 'FS-001', category: 'Furniture & Supplies', date: '2026-04-11', startTime: '10:00', endTime: '14:00', status: 'Upcoming', building: 'Equipment Store', floor: '-' },
  { id: 'RES-009', resource: 'Networking Lab', resourceId: 'CL-004', category: 'Computer Labs', date: '2026-04-07', startTime: '10:00', endTime: '12:00', status: 'Completed', building: 'Block B', floor: '3rd Floor' },
  { id: 'RES-010', resource: 'Table Tennis Room', resourceId: 'SR-002', category: 'Sports & Recreation', date: '2026-04-06', startTime: '17:00', endTime: '19:00', status: 'Completed', building: 'Sports Complex', floor: 'Ground Floor' },
  { id: 'RES-011', resource: 'DSLR Camera — Canon EOS', resourceId: 'AV-005', category: 'AV & Multimedia Equipment', date: '2026-04-11', startTime: '08:00', endTime: '17:00', status: 'In Queue', building: 'Media Room', floor: '-' },
  { id: 'RES-012', resource: 'Computer Lab 2', resourceId: 'CL-002', category: 'Computer Labs', date: '2026-04-12', startTime: '14:00', endTime: '16:00', status: 'In Queue', building: 'Block B', floor: '2nd Floor' },
]

const statusColor = {
  Active: 'bg-green-50 text-green-700 border-green-200',
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-gray-100 text-gray-500 border-gray-200',
  'In Queue': 'bg-amber-50 text-amber-700 border-amber-200',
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
  const [currentWeek, setCurrentWeek] = useState(new Date('2026-04-08'))
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [view, setView] = useState('calendar') // 'calendar' | 'list'

  const weekDays = getDaysOfWeek(currentWeek)

  const filtered = sampleReservations.filter(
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
  const active = filtered.filter((r) => r.status === 'Active').length
  const upcoming = filtered.filter((r) => r.status === 'Upcoming').length
  const inQueue = filtered.filter((r) => r.status === 'In Queue').length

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

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-primary/5 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            </div>
            <div>
              <p className="text-xl font-bold text-primary">{active}</p>
              <p className="text-xs text-primary/40">Active Now</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
            </div>
            <div>
              <p className="text-xl font-bold text-primary">{upcoming}</p>
              <p className="text-xs text-primary/40">Upcoming</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" /></svg>
            </div>
            <div>
              <p className="text-xl font-bold text-primary">{inQueue}</p>
              <p className="text-xs text-primary/40">In Queue</p>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-2xl border border-primary/5 p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left: Week nav */}
          <div className="flex items-center gap-2">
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

          {/* Right: filters */}
          <div className="flex items-center gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-primary/10 bg-light-input text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="flex gap-1 bg-light-input border border-primary/10 rounded-xl p-1">
              <button
                onClick={() => setView('calendar')}
                className={`p-2 rounded-lg transition-all ${view === 'calendar' ? 'bg-primary text-white shadow-sm' : 'text-primary/40 hover:text-primary'}`}
                title="Calendar View"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-primary text-white shadow-sm' : 'text-primary/40 hover:text-primary'}`}
                title="List View"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* ========== CALENDAR VIEW ========== */}
        {view === 'calendar' && (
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
        )}

        {/* ========== LIST VIEW ========== */}
        {view === 'list' && (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-primary/5 py-16 text-center">
                <p className="text-primary/40 text-sm">No reservations found</p>
              </div>
            ) : (
              filtered.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-primary/5 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:shadow-md transition-shadow"
                >
                  {/* Color dot */}
                  <div className={`w-3 h-3 rounded-full shrink-0 ${categoryColor[r.category]}`} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-bold text-primary truncate">{r.resource}</h3>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${statusColor[r.status]}`}>
                        {r.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-primary/40">
                      <span className="font-mono">{r.resourceId}</span>
                      <span>{r.category}</span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5M3.75 3v18m16.5-18v18M5.25 3h13.5M6 6.75h1.5M6 10.5h1.5M6 14.25h1.5M13.5 6.75h1.5M13.5 10.5h1.5M13.5 14.25h1.5" /></svg>
                        {r.building}
                      </span>
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-primary">
                      {new Date(r.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                    <p className="text-xs text-primary/40 mt-0.5">{r.startTime} – {r.endTime}</p>
                  </div>

                  {/* Action */}
                  {r.status === 'Active' || r.status === 'Upcoming' ? (
                    <button className="px-4 py-2 rounded-xl text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition-colors shrink-0">
                      Cancel
                    </button>
                  ) : r.status === 'In Queue' ? (
                    <button className="px-4 py-2 rounded-xl text-xs font-semibold border border-amber-200 text-amber-600 hover:bg-amber-50 transition-colors shrink-0">
                      Leave Queue
                    </button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        )}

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
