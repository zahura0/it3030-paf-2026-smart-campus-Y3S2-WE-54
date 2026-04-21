import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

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
  const { user, token } = useAuth()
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
