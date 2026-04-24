import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../utils/api'
import { useAuth } from '../context/AuthContext'

function getCategory(resource = '') {
  const value = resource.toLowerCase()

  if (value.includes('lecture') || value.includes('auditorium') || value.includes('hall')) {
    return 'Lecture Halls'
  }

  if (value.includes('lab')) {
    return 'Labs'
  }

  if (value.includes('meeting') || value.includes('conference') || value.includes('seminar') || value.includes('discussion')) {
    return 'Meeting Rooms'
  }

  return 'Equipment'
}

function reservationStatus(date, timeSlot) {
  const [startTime] = timeSlot.split(' - ')
  const endDateTime = new Date(`${date}T${startTime}:00`)
  const now = new Date()

  if (endDateTime < now) {
    return 'Completed'
  }

  return 'Upcoming'
}

const statusClasses = {
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-gray-100 text-gray-500 border-gray-200',
}

const categoryOptions = [
  'All Categories',
  'Bookings',
]

const statusColor = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
}

const categoryColor = {
  'Lecture Halls': 'bg-blue-500',
  'Labs': 'bg-green-500',
  'Meeting Rooms': 'bg-purple-500',
  'Equipment': 'bg-orange-500',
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
  const { user, token } = useAuth()
  const [email, setEmail] = useState('')
  const [reservations, setReservations] = useState([])
  const [currentWeek, setCurrentWeek] = useState(new Date('2026-04-08'))
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showRaiseTicketModal, setShowRaiseTicketModal] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [ticketForm, setTicketForm] = useState({
    incidentType: '',
    description: '',
    severity: 'Medium',
    images: []
  })

  const weekDays = getDaysOfWeek(currentWeek)

  const loadBookings = async (emailToLoad) => {
    const emailUsed = (emailToLoad || email).trim()
    if (!emailUsed) {
      setError('Please enter your email to load your bookings.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await fetch(apiUrl(`/api/reservations/email/${encodeURIComponent(emailUsed)}`))
      if (!response.ok) {
        const text = await response.text()
        setError(text || 'Unable to load bookings.')
        setReservations([])
      } else {
        const data = await response.json()
        setReservations(data)
      }
    } catch {
      setError('Network error while loading bookings.')
      setReservations([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email)
      loadBookings(user.email)
    }
  }, [user?.email])

  const handleCancel = async (bookingId) => {
    const emailToUse = user?.email || email.trim()
    if (!emailToUse) return

    try {
      const response = await fetch(apiUrl(`/api/reservations/${bookingId}?email=${encodeURIComponent(emailToUse)}`), {
        method: 'DELETE',
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to cancel reservation.')
      }

      await loadBookings(emailToUse)
    } catch (cancelError) {
      setError(cancelError.message)
    }
  }

  const handleRaiseTicket = (reservation) => {
    setSelectedReservation(reservation)
    setShowRaiseTicketModal(true)
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    setTicketForm(prev => ({
      ...prev,
      images: [...prev.images, ...files]
    }))
  }

  const removeImage = (index) => {
    setTicketForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const submitTicket = async () => {
    if (!ticketForm.incidentType || !ticketForm.description) {
      alert('Please fill in all required fields')
      return
    }

    try {
      const formData = new FormData()
      formData.append('studentId', user?.studentId || 'IT20200145')
      formData.append('studentName', user?.fullName || 'Kasun Perera')
      formData.append('studentEmail', user?.studentEmail || 'kasun.perera@campus.edu')
      formData.append('faculty', user?.faculty || 'Faculty of Computing')
      formData.append('resourceId', selectedReservation.resourceId)
      formData.append('resourceName', selectedReservation.resource)
      formData.append('incidentType', ticketForm.incidentType)
      formData.append('description', ticketForm.description)
      formData.append('severity', ticketForm.severity)

      ticketForm.images.forEach((image) => {
        formData.append('images', image)
      })

      const response = await fetch('http://localhost:8080/api/incidents', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        alert('Ticket submitted successfully!')
        setShowRaiseTicketModal(false)
        setTicketForm({
          incidentType: '',
          description: '',
          severity: 'Medium',
          images: []
        })
        setSelectedReservation(null)
      } else {
        alert('Failed to submit ticket. Please try again.')
      }
    } catch (submitError) {
      console.error('Error submitting ticket:', submitError)
      alert('Error submitting ticket. Please try again.')
    }
  }

  const filtered = reservations.filter(
    (r) => selectedCategory === 'All Categories' || r.category === 'Bookings'
  ).map((r) => ({
    id: r.bookingId,
    resource: r.resource,
    date: r.date,
    startTime: r.startTime || r.timeSlot?.split(' - ')[0] || '',
    endTime: r.endTime || r.timeSlot?.split(' - ')[1] || '',
    timeSlot: r.timeSlot,
    status: r.status || 'Pending',
    purpose: r.purpose || '',
    expectedAttendees: r.expectedAttendees || '-',
    category: getCategory(r.resource),
    building: r.building || 'Campus',
    floor: r.floor || '-',
    resourceId: r.resourceId || 'N/A',
    fullName: r.fullName || '',
  }))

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

  // Stats (time-based)
  const stats = useMemo(() => {
    const upcoming = reservations.filter((r) => r.timeSlot && reservationStatus(r.date, r.timeSlot) === 'Upcoming').length
    const completed = reservations.length - upcoming
    return { total: reservations.length, upcoming, completed }
  }, [reservations])

  // Stats (backend status-based)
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
          <p className="mt-2 text-primary/40">Bookings for {user?.fullName || user?.email}</p>
        </div>

        {/* Summary Stats (time-based) */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Total</p>
            <p className="text-3xl font-extrabold text-primary mt-2">{stats.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Upcoming</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.upcoming}</p>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Completed</p>
            <p className="text-3xl font-extrabold text-gray-500 mt-2">{stats.completed}</p>
          </div>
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
                onClick={() => loadBookings()}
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

        {/* Status Stats (backend status-based) */}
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
        <div className="bg-white rounded-2xl border border-primary/5 overflow-hidden mb-8">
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

        {/* ========== CARD VIEW ========== */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center text-primary/50">Loading reservations...</div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center">
            <p className="text-primary/45">No bookings yet for lecture halls, labs, meeting rooms, or equipment.</p>
            <Link to="/resources" className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Book a Resource
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {reservations.map((reservation) => {
              const category = getCategory(reservation.resource)
              const status = reservation.timeSlot ? reservationStatus(reservation.date, reservation.timeSlot) : 'Upcoming'

              return (
                <div key={reservation.bookingId} className="bg-white rounded-2xl border border-primary/5 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary/35">{category}</p>
                      <h3 className="mt-1 text-lg font-bold text-primary leading-snug">{reservation.resource}</h3>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full border ${statusClasses[status]}`}>
                      {status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm text-primary/55">
                    <p><span className="font-semibold text-primary/70">Date:</span> {reservation.date}</p>
                    <p><span className="font-semibold text-primary/70">Time:</span> {reservation.timeSlot}</p>
                    <p><span className="font-semibold text-primary/70">Status:</span> <span className={`font-semibold px-1.5 py-0.5 rounded text-xs border ${statusColor[reservation.status || 'Pending']}`}>{reservation.status || 'Pending'}</span></p>
                    <p><span className="font-semibold text-primary/70">Booked by:</span> {reservation.fullName}</p>
                  </div>

                  <div className="mt-5">
                    {status === 'Upcoming' ? (
                      <button
                        onClick={() => handleCancel(reservation.bookingId)}
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        Cancel Booking
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-500 border border-gray-200 cursor-not-allowed"
                      >
                        Completed
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ========== LIST VIEW ========== */}
        <div className="bg-white rounded-2xl border border-primary/5 overflow-hidden">
          <div className="p-4 border-b border-primary/5">
            <h2 className="text-lg font-semibold text-primary">My Reservations</h2>
            <p className="text-sm text-primary/60">View and manage your resource reservations</p>
          </div>

          <div className="divide-y divide-primary/5">
            {filtered.map((r) => (
              <div key={r.id} className="p-4 hover:bg-primary/5 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-primary">{r.resource}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor[r.status]}`}>
                        {r.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-primary/60">
                      <div>
                        <span className="font-medium">ID:</span> {r.resourceId}
                      </div>
                      <div>
                        <span className="font-medium">Date:</span> {r.date}
                      </div>
                      <div>
                        <span className="font-medium">Time:</span> {r.startTime} - {r.endTime}
                      </div>
                      <div>
                        <span className="font-medium">Location:</span> {r.building}, {r.floor}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {(r.status === 'Approved' || r.status === 'Completed') && (
                      <button
                        onClick={() => handleRaiseTicket(r)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors border border-red-200"
                      >
                        Report Issue
                      </button>
                    )}
                  </div>
                </div>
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

        {/* Raise Ticket Modal */}
        {showRaiseTicketModal && selectedReservation && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowRaiseTicketModal(false)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Report Issue</h2>
                <button onClick={() => setShowRaiseTicketModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="px-6 py-5 space-y-5">
                {/* Resource Info */}
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Resource Details</h3>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="font-medium text-gray-900">{selectedReservation.resource}</p>
                    <p className="text-sm text-gray-500">ID: {selectedReservation.resourceId}</p>
                    <p className="text-sm text-gray-500">Date: {selectedReservation.date} | Time: {selectedReservation.startTime} - {selectedReservation.endTime}</p>
                  </div>
                </div>

                {/* Incident Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Incident Type *</label>
                  <select
                    value={ticketForm.incidentType}
                    onChange={(e) => setTicketForm(prev => ({ ...prev, incidentType: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="">Select incident type</option>
                    <option value="Hardware Damage">Hardware Damage</option>
                    <option value="Equipment Malfunction">Equipment Malfunction</option>
                    <option value="Furniture Damage">Furniture Damage</option>
                    <option value="Facility Issue">Facility Issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Severity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
                  <select
                    value={ticketForm.severity}
                    onChange={(e) => setTicketForm(prev => ({ ...prev, severity: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <textarea
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Please describe the issue in detail..."
                    rows={4}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attach Images (Optional)</label>
                  <div className="space-y-3">
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                        </svg>
                        <p className="text-sm text-gray-500">Click to upload images</p>
                        <p className="text-xs text-gray-400">PNG, JPG up to 10MB each</p>
                      </label>
                    </div>

                    {/* Image Preview */}
                    {ticketForm.images.length > 0 && (
                      <div className="grid grid-cols-3 gap-3">
                        {ticketForm.images.map((file, index) => (
                          <div key={index} className="relative bg-gray-100 rounded-lg aspect-square flex flex-col items-center justify-center border-2 border-gray-200">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Upload ${index + 1}`}
                              className="w-full h-full object-cover rounded-lg"
                            />
                            <button
                              onClick={() => removeImage(index)}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={submitTicket}
                    className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors"
                  >
                    Submit Report
                  </button>
                  <button
                    onClick={() => setShowRaiseTicketModal(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
