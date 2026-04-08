import { useState } from 'react'

const sampleBookings = [
  { id: 'BK-0001', studentName: 'Kasun Perera', studentId: 'IT20200145', faculty: 'Faculty of Computing', resourceId: 'RES-002', resourceName: 'Computer Lab 01', date: '2026-04-10', timeSlot: '08:00 – 10:00', purpose: 'Software Engineering Lab Session', participants: 38, status: 'Pending', requestedAt: '2026-04-07 14:30' },
  { id: 'BK-0002', studentName: 'Nimali Fernando', studentId: 'BM20200089', faculty: 'Faculty of Business', resourceId: 'RES-006', resourceName: 'Seminar Hall 02', date: '2026-04-10', timeSlot: '10:00 – 12:00', purpose: 'Business Strategy Presentation', participants: 45, status: 'Approved', requestedAt: '2026-04-06 09:15' },
  { id: 'BK-0003', studentName: 'Tharindu Silva', studentId: 'EN20200032', faculty: 'Faculty of Engineering', resourceId: 'RES-005', resourceName: 'Engineering Workshop', date: '2026-04-10', timeSlot: '13:00 – 15:00', purpose: 'Mechanical Design Project Work', participants: 20, status: 'Approved', requestedAt: '2026-04-05 16:45' },
  { id: 'BK-0004', studentName: 'Dilini Jayawardena', studentId: 'IT20200201', faculty: 'Faculty of Computing', resourceId: 'RES-002', resourceName: 'Computer Lab 01', date: '2026-04-10', timeSlot: '10:00 – 12:00', purpose: 'Database Systems Tutorial', participants: 35, status: 'Conflict', requestedAt: '2026-04-07 11:00', conflictWith: 'BK-0005' },
  { id: 'BK-0005', studentName: 'Sachini Wijesinghe', studentId: 'IT20200178', faculty: 'Faculty of Computing', resourceId: 'RES-002', resourceName: 'Computer Lab 01', date: '2026-04-10', timeSlot: '10:00 – 12:00', purpose: 'Web Development Workshop', participants: 30, status: 'Conflict', requestedAt: '2026-04-07 10:20', conflictWith: 'BK-0004' },
  { id: 'BK-0006', studentName: 'Amith Rathnayake', studentId: 'EN20200055', faculty: 'Faculty of Engineering', resourceId: 'RES-008', resourceName: 'Electronics Lab', date: '2026-04-11', timeSlot: '08:00 – 10:00', purpose: 'Circuit Design Practical', participants: 28, status: 'Pending', requestedAt: '2026-04-08 08:00' },
  { id: 'BK-0007', studentName: 'Ravindu Bandara', studentId: 'BM20200115', faculty: 'Faculty of Business', resourceId: 'RES-001', resourceName: 'Lecture Hall A', date: '2026-04-09', timeSlot: '14:00 – 16:00', purpose: 'Guest Lecture – Digital Marketing', participants: 90, status: 'Approved', requestedAt: '2026-04-04 13:30' },
  { id: 'BK-0008', studentName: 'Kasun Perera', studentId: 'IT20200145', faculty: 'Faculty of Computing', resourceId: 'RES-007', resourceName: 'Network Lab', date: '2026-04-08', timeSlot: '10:00 – 12:00', purpose: 'Cisco Routing & Switching Lab', participants: 25, status: 'Completed', requestedAt: '2026-04-03 10:00' },
  { id: 'BK-0009', studentName: 'Nimali Fernando', studentId: 'BM20200089', faculty: 'Faculty of Business', resourceId: 'RES-004', resourceName: 'Conference Room B', date: '2026-04-07', timeSlot: '09:00 – 11:00', purpose: 'Team Project Meeting', participants: 12, status: 'Cancelled', requestedAt: '2026-04-02 15:00' },
]

const timeSlots = ['08:00 – 10:00', '10:00 – 12:00', '13:00 – 15:00', '14:00 – 16:00', '15:00 – 17:00']

const statusColor = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Conflict: 'bg-red-50 text-red-700 border-red-200',
  Completed: 'bg-blue-50 text-blue-700 border-blue-200',
  Cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
}

const facultyBadge = {
  'Faculty of Computing': 'bg-blue-50 text-blue-700',
  'Faculty of Business': 'bg-purple-50 text-purple-700',
  'Faculty of Engineering': 'bg-cyan-50 text-cyan-700',
}

export default function BookingManagement() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [bookings, setBookings] = useState(sampleBookings)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [activeView, setActiveView] = useState('list')

  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase()
    const matchSearch =
      b.studentName.toLowerCase().includes(q) ||
      b.studentId.toLowerCase().includes(q) ||
      b.resourceName.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || b.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateBookingStatus = (id, newStatus) => {
    setBookings(bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b)))
    if (selectedBooking?.id === id) setSelectedBooking({ ...selectedBooking, status: newStatus })
  }

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length
  const conflictCount = bookings.filter((b) => b.status === 'Conflict').length

  // Build schedule grid for calendar view
  const uniqueDates = [...new Set(bookings.map((b) => b.date))].sort()
  const scheduleByDate = {}
  uniqueDates.forEach((d) => {
    scheduleByDate[d] = bookings.filter((b) => b.date === d && b.status !== 'Cancelled')
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
          <p className="text-gray-500 mt-1">Review booking requests, resolve conflicts, and manage resource scheduling</p>
        </div>
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1">
          <button
            onClick={() => setActiveView('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'list' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}
          >
            List View
          </button>
          <button
            onClick={() => setActiveView('schedule')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'schedule' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}
          >
            Schedule View
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
            <p className="text-xs text-gray-500">Pending Review</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{approvedCount}</p>
            <p className="text-xs text-gray-500">Approved</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{conflictCount}</p>
            <p className="text-xs text-gray-500">Conflicts</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by student, resource, or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Conflict">Conflict</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* List View */}
      {activeView === 'list' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-5 py-3 text-left font-semibold">Booking</th>
                  <th className="px-5 py-3 text-left font-semibold">Student</th>
                  <th className="px-5 py-3 text-left font-semibold">Resource</th>
                  <th className="px-5 py-3 text-left font-semibold">Date & Time</th>
                  <th className="px-5 py-3 text-left font-semibold hidden lg:table-cell">Participants</th>
                  <th className="px-5 py-3 text-left font-semibold">Status</th>
                  <th className="px-5 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400">No bookings found</td></tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className={`hover:bg-gray-50/60 transition-colors ${b.status === 'Conflict' ? 'bg-red-50/30' : ''}`}>
                      <td className="px-5 py-3 font-mono text-xs text-gray-600">{b.id}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-900">{b.studentName}</div>
                        <div className="text-xs text-gray-400">{b.studentId}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="text-gray-800">{b.resourceName}</div>
                        <div className="text-xs text-gray-400 font-mono">{b.resourceId}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="text-gray-800 whitespace-nowrap">{b.date}</div>
                        <div className="text-xs text-gray-400">{b.timeSlot}</div>
                      </td>
                      <td className="px-5 py-3 hidden lg:table-cell text-gray-600">{b.participants}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[b.status]}`}>
                          {b.status}
                        </span>
                        {b.conflictWith && (
                          <div className="text-[10px] text-red-500 mt-0.5">Conflicts with {b.conflictWith}</div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                          >
                            View
                          </button>
                          {b.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => updateBookingStatus(b.id, 'Approved')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {b.status === 'Conflict' && (
                            <button
                              onClick={() => updateBookingStatus(b.id, 'Approved')}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                            >
                              Force Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule View */}
      {activeView === 'schedule' && (
        <div className="space-y-4">
          {uniqueDates.map((date) => (
            <div key={date} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700">{date}</h3>
              </div>
              <div className="p-4 space-y-2">
                {scheduleByDate[date].map((b) => (
                  <div
                    key={b.id}
                    className={`flex items-center gap-4 p-3 rounded-lg border cursor-pointer hover:shadow-sm transition-shadow ${
                      b.status === 'Conflict'
                        ? 'border-red-200 bg-red-50/50'
                        : b.status === 'Approved'
                        ? 'border-green-200 bg-green-50/30'
                        : 'border-gray-200 bg-gray-50/30'
                    }`}
                    onClick={() => setSelectedBooking(b)}
                  >
                    <div className="w-28 shrink-0">
                      <p className="text-sm font-semibold text-gray-800">{b.timeSlot.split(' – ')[0]}</p>
                      <p className="text-xs text-gray-400">to {b.timeSlot.split(' – ')[1]}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{b.resourceName}</p>
                      <p className="text-xs text-gray-500 truncate">{b.purpose}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-500">{b.studentName}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusColor[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
                {scheduleByDate[date].length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">No bookings for this date</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-gray-500">{selectedBooking.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[selectedBooking.status]}`}>
                  {selectedBooking.status}
                </span>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-5">
              {/* Student */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Requester</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Student</p>
                    <p className="text-sm font-medium text-gray-900">{selectedBooking.studentName}</p>
                    <p className="text-xs text-gray-500">{selectedBooking.studentId}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Faculty</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${facultyBadge[selectedBooking.faculty]}`}>{selectedBooking.faculty}</span>
                  </div>
                </div>
              </div>
              {/* Booking Details */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Booking Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Resource</p>
                    <p className="text-sm font-medium text-gray-900">{selectedBooking.resourceName}</p>
                    <p className="text-xs text-gray-400 font-mono">{selectedBooking.resourceId}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Date & Time</p>
                    <p className="text-sm font-medium text-gray-900">{selectedBooking.date}</p>
                    <p className="text-xs text-gray-500">{selectedBooking.timeSlot}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Participants</p>
                    <p className="text-sm font-medium text-gray-900">{selectedBooking.participants}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Requested At</p>
                    <p className="text-sm font-medium text-gray-900">{selectedBooking.requestedAt}</p>
                  </div>
                </div>
              </div>
              {/* Purpose */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Purpose</h3>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-800">{selectedBooking.purpose}</p>
                </div>
              </div>
              {/* Conflict Warning */}
              {selectedBooking.conflictWith && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                    <span className="text-sm font-semibold text-red-700">Schedule Conflict Detected</span>
                  </div>
                  <p className="text-xs text-red-600 mt-1">
                    This booking overlaps with <span className="font-mono font-bold">{selectedBooking.conflictWith}</span> for the same resource and time slot. Only one can be approved.
                  </p>
                </div>
              )}
              {/* Actions */}
              <div className="flex gap-2 pt-2">
                {selectedBooking.status === 'Pending' && (
                  <>
                    <button onClick={() => updateBookingStatus(selectedBooking.id, 'Approved')} className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors">
                      Approve
                    </button>
                    <button onClick={() => updateBookingStatus(selectedBooking.id, 'Cancelled')} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors">
                      Reject
                    </button>
                  </>
                )}
                {selectedBooking.status === 'Conflict' && (
                  <button onClick={() => updateBookingStatus(selectedBooking.id, 'Approved')} className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 transition-colors">
                    Force Approve This
                  </button>
                )}
                <button onClick={() => setSelectedBooking(null)} className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
