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

const categoryColor = {
  'Lecture Halls': 'bg-blue-500',
  'Labs': 'bg-green-500',
  'Meeting Rooms': 'bg-purple-500',
  'Equipment': 'bg-orange-500',
}

const statusColor = {
  'Upcoming': 'bg-blue-50 text-blue-700 border-blue-200',
  'Completed': 'bg-gray-50 text-gray-700 border-gray-200',
}

export default function MyReservations() {
  const { user, token } = useAuth()
  const [reservations, setReservations] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [currentWeek, setCurrentWeek] = useState(new Date('2026-04-08'))
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [showRaiseTicketModal, setShowRaiseTicketModal] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [ticketForm, setTicketForm] = useState({
    incidentType: '',
    description: '',
    severity: 'Medium',
    images: []
  })

  const loadReservations = async () => {
    if (!user?.email) {
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(apiUrl(`/api/reservations/email/${encodeURIComponent(user.email)}`))
      if (!response.ok) {
        throw new Error('Failed to load your reservations.')
      }
      const data = await response.json()
      setReservations(data)
    } catch {
      setError('Unable to load reservations right now. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadReservations()
  }, [user?.email])

  const stats = useMemo(() => {
    const upcoming = reservations.filter((r) => reservationStatus(r.date, r.timeSlot) === 'Upcoming').length
    const completed = reservations.length - upcoming

    return {
      total: reservations.length,
      upcoming,
      completed,
    }
  }, [reservations])

  const handleCancel = async (bookingId) => {
    if (!user?.email) {
      return
    }

    try {
      const response = await fetch(apiUrl(`/api/reservations/${bookingId}?email=${encodeURIComponent(user.email)}`), {
        method: 'DELETE',
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to cancel reservation.')
      }

      await loadReservations()
    } catch (cancelError) {
      setError(cancelError.message)
    }
  }

  if (!user?.email) {
    return (
      <div className="py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-primary/5 p-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">My Reservations</h1>
            <p className="mt-3 text-primary/45">Please log in to view your bookings.</p>
            <Link to="/login" className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    )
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

      ticketForm.images.forEach((image, index) => {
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
    } catch (error) {
      console.error('Error submitting ticket:', error)
      alert('Error submitting ticket. Please try again.')
    }
  }

  const filtered = reservations.filter((r) => {
    if (selectedCategory === 'All Categories') return true
    return getCategory(r.resource) === selectedCategory
  }).map((r) => {
    const [startTime, endTime] = r.timeSlot.split(' - ')
    return {
      id: r.bookingId,
      resource: r.resource,
      status: reservationStatus(r.date, r.timeSlot),
      resourceId: r.resourceId || 'N/A',
      startTime,
      endTime,
      building: 'Main Building', // Default values since not in original data
      floor: '1st Floor',
      date: r.date,
      fullName: r.fullName
    }
  })

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            My <span className="text-accent-orange">Reservations</span>
          </h1>
          <p className="mt-2 text-primary/40">Bookings for {user.fullName || user.email}</p>
        </div>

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

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center text-primary/50">Loading reservations...</div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center">
            <p className="text-primary/45">No bookings yet for lecture halls, labs, meeting rooms, or equipment.</p>
            <Link to="/resources" className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Book a Resource
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {reservations.map((reservation) => {
              const category = getCategory(reservation.resource)
              const status = reservationStatus(reservation.date, reservation.timeSlot)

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
                    {(r.status === 'Active' || r.status === 'Completed') && (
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
