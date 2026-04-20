import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { apiFetch } from '../../utils/api.js'

const statusColor = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-green-50 text-green-700 border-green-200',
  CONFLICT: 'bg-red-50 text-red-700 border-red-200',
  COMPLETED: 'bg-blue-50 text-blue-700 border-blue-200',
  CANCELLED: 'bg-gray-100 text-gray-500 border-gray-200',
}

function statusLabel(status) {
  const normalized = (status || '').toUpperCase()
  return normalized.charAt(0) + normalized.slice(1).toLowerCase()
}

function formatTimeRange(start, end) {
  if (!start || !end) return '-'
  return `${start.slice(0, 5)} - ${end.slice(0, 5)}`
}

export default function BookingManagement() {
  const { token } = useAuth()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [bookings, setBookings] = useState([])
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const res = await apiFetch('/api/bookings', { method: 'GET' }, token)
      if (!res.ok) {
        throw new Error(await res.text())
      }
      const data = await res.json()
      setBookings(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error(`Failed to load bookings: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchBookings()
    }
  }, [token])

  const filtered = useMemo(() => {
    return bookings.filter((booking) => {
      const q = search.toLowerCase()
      const matchesSearch =
        (booking.studentName || '').toLowerCase().includes(q) ||
        (booking.studentId || '').toLowerCase().includes(q) ||
        (booking.resourceName || '').toLowerCase().includes(q) ||
        (booking.bookingCode || '').toLowerCase().includes(q)

      const normalizedStatus = (booking.status || '').toUpperCase()
      const matchesStatus = filterStatus === 'All' || normalizedStatus === filterStatus
      return matchesSearch && matchesStatus
    })
  }, [bookings, search, filterStatus])

  const counts = useMemo(() => {
    return {
      pending: bookings.filter((b) => (b.status || '').toUpperCase() === 'PENDING').length,
      approved: bookings.filter((b) => (b.status || '').toUpperCase() === 'APPROVED').length,
      conflict: bookings.filter((b) => (b.status || '').toUpperCase() === 'CONFLICT').length,
    }
  }, [bookings])

  const updateBookingStatus = async (id, newStatus) => {
    try {
      const res = await apiFetch(
        `/api/bookings/${id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus }),
        },
        token
      )

      if (!res.ok) {
        throw new Error(await res.text())
      }

      const updated = await res.json()
      setBookings((prev) => prev.map((booking) => (booking.id === id ? updated : booking)))
      setSelectedBooking((prev) => (prev?.id === id ? updated : prev))
      toast.success(`Booking ${statusLabel(newStatus).toLowerCase()} successfully`)
    } catch (err) {
      toast.error(`Failed to update booking: ${err.message}`)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
        <p className="text-gray-500 mt-1">Student booking requests are shown here for admin review</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-900">{counts.pending}</p>
          <p className="text-xs text-gray-500">Pending</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-900">{counts.approved}</p>
          <p className="text-xs text-gray-500">Approved</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-900">{counts.conflict}</p>
          <p className="text-xs text-gray-500">Conflict</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by student, resource, or booking code"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-sm"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-white"
        >
          <option value="All">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="CONFLICT">Conflict</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Booking</th>
                <th className="px-5 py-3 text-left font-semibold">Student</th>
                <th className="px-5 py-3 text-left font-semibold">Resource</th>
                <th className="px-5 py-3 text-left font-semibold">Date and Time</th>
                <th className="px-5 py-3 text-left font-semibold hidden lg:table-cell">Participants</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-8 text-gray-400">Loading bookings...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-8 text-gray-400">No bookings found</td></tr>
              ) : (
                filtered.map((booking) => {
                  const normalizedStatus = (booking.status || '').toUpperCase()
                  return (
                    <tr key={booking.id} className={`hover:bg-gray-50/60 transition-colors ${normalizedStatus === 'CONFLICT' ? 'bg-red-50/30' : ''}`}>
                      <td className="px-5 py-3 font-mono text-xs text-gray-600">{booking.bookingCode}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-900">{booking.studentName}</div>
                        <div className="text-xs text-gray-400">{booking.studentId}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="text-gray-800">{booking.resourceName}</div>
                        <div className="text-xs text-gray-400 font-mono">{booking.resourceCode}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="text-gray-800">{booking.date}</div>
                        <div className="text-xs text-gray-400">{formatTimeRange(booking.startTime, booking.endTime)}</div>
                      </td>
                      <td className="px-5 py-3 hidden lg:table-cell text-gray-600">{booking.participants}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[normalizedStatus] || statusColor.CANCELLED}`}>
                          {statusLabel(normalizedStatus)}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1 flex-wrap">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                          >
                            View
                          </button>
                          {normalizedStatus === 'PENDING' && (
                            <>
                              <button
                                onClick={() => updateBookingStatus(booking.id, 'APPROVED')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateBookingStatus(booking.id, 'CANCELLED')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-gray-500">{selectedBooking.bookingCode}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[(selectedBooking.status || '').toUpperCase()] || statusColor.CANCELLED}`}>
                  {statusLabel(selectedBooking.status || '')}
                </span>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Student</p>
                  <p className="font-medium text-gray-900">{selectedBooking.studentName}</p>
                  <p className="text-xs text-gray-500">{selectedBooking.studentEmail}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Faculty</p>
                  <p className="font-medium text-gray-900">{selectedBooking.faculty || '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Resource</p>
                  <p className="font-medium text-gray-900">{selectedBooking.resourceName}</p>
                  <p className="text-xs text-gray-500">{selectedBooking.resourceCode}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Date and Time</p>
                  <p className="font-medium text-gray-900">{selectedBooking.date}</p>
                  <p className="text-xs text-gray-500">{formatTimeRange(selectedBooking.startTime, selectedBooking.endTime)}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Purpose</p>
                <p className="text-gray-800">{selectedBooking.purpose}</p>
              </div>

              <div className="flex gap-2 pt-2">
                {(selectedBooking.status || '').toUpperCase() === 'PENDING' && (
                  <>
                    <button onClick={() => updateBookingStatus(selectedBooking.id, 'APPROVED')} className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors">
                      Approve
                    </button>
                    <button onClick={() => updateBookingStatus(selectedBooking.id, 'CANCELLED')} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors">
                      Reject
                    </button>
                  </>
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
