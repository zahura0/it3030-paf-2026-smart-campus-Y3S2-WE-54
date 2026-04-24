import { useState, useEffect } from 'react'

const statusColor = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Completed: 'bg-blue-50 text-blue-700 border-blue-200',
  Cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
}

export default function ResourceReservations() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [reservations, setReservations] = useState([])
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchReservations()
  }, [])

  const fetchReservations = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/reservations')
      if (response.ok) {
        const data = await response.json()
        // Map reservations to display format with status from backend
        const mappedReservations = data.map((res) => ({
          id: res.bookingId,
          fullName: res.fullName,
          email: res.email,
          resource: res.resource,
          date: res.date,
          timeSlot: res.timeSlot,
          startTime: res.startTime,
          endTime: res.endTime,
          purpose: res.purpose || '',
          expectedAttendees: res.expectedAttendees || '',
          status: res.status || 'Pending', // Use status from backend
          rejectionReason: res.rejectionReason || '',
          requestedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        }))
        setReservations(mappedReservations)
      } else {
        setError('Failed to fetch reservations')
      }
    } catch (err) {
      console.error('Error fetching reservations:', err)
      setError('Network error while fetching reservations')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (id, newStatus, reason = '') => {
    updateReservationStatus(id, newStatus, reason)
    // Call backend to persist the change
    try {
      const response = await fetch(`http://localhost:8080/api/reservations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, reason }),
      })
      if (!response.ok) {
        console.error('Error updating reservation status:', response.statusText)
        setError('Failed to update reservation status')
        // Revert the local change
        fetchReservations()
      }
    } catch (err) {
      console.error('Error updating reservation status:', err)
      setError('Network error while updating status')
      // Revert the local change
      fetchReservations()
    }
  }

  const filtered = reservations.filter((r) => {
    const q = search.toLowerCase()
    const matchSearch =
      r.fullName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.resource.toLowerCase().includes(q) ||
      String(r.id).includes(q)
    const matchStatus = filterStatus === 'All' || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateReservationStatus = (id, newStatus, reason = '') => {
    setReservations(reservations.map((r) => (r.id === id ? { ...r, status: newStatus, rejectionReason: newStatus === 'Rejected' ? reason : '' } : r)))
    if (selectedReservation?.id === id) setSelectedReservation({ ...selectedReservation, status: newStatus, rejectionReason: newStatus === 'Rejected' ? reason : '' })
  }

  const approvedCount = reservations.filter((r) => r.status === 'Approved').length
  const pendingCount = reservations.filter((r) => r.status === 'Pending').length
  const rejectedCount = reservations.filter((r) => r.status === 'Rejected').length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Resource Reservations</h1>
            <p className="text-gray-500 mt-1">Loading reservations...</p>
          </div>
        </div>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Resource Reservations</h1>
            <p className="text-red-500 mt-1">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resource Reservations</h1>
          <p className="text-gray-500 mt-1">Manage campus resource reservation requests</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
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
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
            <p className="text-xs text-gray-500">Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{rejectedCount}</p>
            <p className="text-xs text-gray-500">Rejected</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by name, email, resource, or booking ID..."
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
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Reservations Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Booking ID</th>
                <th className="px-5 py-3 text-left font-semibold">Requester</th>
                <th className="px-5 py-3 text-left font-semibold">Resource</th>
                <th className="px-5 py-3 text-left font-semibold">Date & Time</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No reservations found</td></tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-gray-600">{r.id}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-900">{r.fullName}</div>
                      <div className="text-xs text-gray-400">{r.email}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-gray-800">{r.resource}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-gray-800 whitespace-nowrap">{r.date}</div>
                      <div className="text-xs text-gray-400">{r.startTime ? `${r.startTime} - ${r.endTime}` : r.timeSlot}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1 flex-wrap">
                        <button
                          onClick={() => setSelectedReservation(r)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                          title="View full details"
                        >
                          View
                        </button>
                        {r.status !== 'Approved' && r.status !== 'Rejected' && (
                          <button
                            onClick={() => handleStatusChange(r.id, 'Approved')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                            title="Approve this reservation"
                          >
                            Approve
                          </button>
                        )}
                        {r.status !== 'Rejected' && r.status !== 'Approved' && (
                          <button
                            onClick={() => {
                              setRejectTarget(r)
                              setRejectReason('')
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            title="Reject this reservation"
                          >
                            Reject
                          </button>
                        )}
                        {r.status === 'Approved' && (
                          <button
                            onClick={() => handleStatusChange(r.id, 'Cancelled')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                            title="Cancel this reservation"
                          >
                            Cancel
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

      {/* Reservation Detail Modal */}
      {selectedReservation && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedReservation(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-gray-500">Booking #{selectedReservation.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[selectedReservation.status]}`}>
                  {selectedReservation.status}
                </span>
              </div>
              <button onClick={() => setSelectedReservation(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-5">
              {/* Requester */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Requester</h3>
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Full Name</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.fullName}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.email}</p>
                  </div>
                </div>
              </div>
              {/* Reservation Details */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Reservation Details</h3>
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Resource</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.resource}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Date</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.date}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Time Range</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.startTime ? `${selectedReservation.startTime} - ${selectedReservation.endTime}` : selectedReservation.timeSlot}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Purpose</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.purpose || 'Not specified'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Expected Attendees</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.expectedAttendees || '—'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Requested At</p>
                    <p className="text-sm font-medium text-gray-900">{selectedReservation.requestedAt}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${
                    selectedReservation.status === 'Pending' ? 'bg-amber-50' : 
                    selectedReservation.status === 'Approved' ? 'bg-green-50' :
                    selectedReservation.status === 'Rejected' ? 'bg-red-50' :
                    'bg-gray-50'
                  }`}>
                    <p className="text-xs text-gray-400">Reservation Status</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`w-2 h-2 rounded-full ${
                        selectedReservation.status === 'Pending' ? 'bg-amber-500' :
                        selectedReservation.status === 'Approved' ? 'bg-green-500' :
                        selectedReservation.status === 'Rejected' ? 'bg-red-500' :
                        'bg-gray-500'
                      }`}></span>
                      <p className="text-sm font-medium text-gray-900">{selectedReservation.status}</p>
                    </div>
                  </div>
                  {selectedReservation.rejectionReason && (
                    <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                      <p className="text-xs text-red-400 uppercase tracking-wider mb-1">Rejection Reason</p>
                      <p className="text-sm text-gray-900">{selectedReservation.rejectionReason}</p>
                    </div>
                  )}
                </div>
              </div>
              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">Actions</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor[selectedReservation.status]}`}>
                    Current: {selectedReservation.status}
                  </span>
                </div>
                {selectedReservation.status === 'Pending' && (
                  <>
                    <button 
                      onClick={() => {
                        handleStatusChange(selectedReservation.id, 'Approved')
                        setSelectedReservation(null)
                      }} 
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                      Approve Request
                    </button>
                    <button 
                      onClick={() => {
                        setRejectTarget(selectedReservation)
                        setRejectReason('')
                      }} 
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                      Reject Request
                    </button>
                  </>
                )}
                {selectedReservation.status === 'Approved' && (
                  <button 
                    onClick={() => {
                      handleStatusChange(selectedReservation.id, 'Cancelled')
                      setSelectedReservation(null)
                    }} 
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-600 text-white hover:bg-gray-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                    Cancel Reservation
                  </button>
                )}
                {selectedReservation.status === 'Rejected' && (
                  <button 
                    onClick={() => {
                      handleStatusChange(selectedReservation.id, 'Pending')
                      setSelectedReservation(null)
                    }} 
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-600 text-white hover:bg-amber-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                    Reconsider Request
                  </button>
                )}
                <button 
                  onClick={() => setSelectedReservation(null)} 
                  className="ml-auto px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setRejectTarget(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Reject Reservation</h2>
                <p className="text-sm text-gray-500">Provide a rejection reason for this reservation.</p>
              </div>
              <button onClick={() => setRejectTarget(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">Reservation</p>
                <p className="text-sm text-gray-700">{rejectTarget.resource} on {rejectTarget.date} at {rejectTarget.timeSlot}</p>
                <p className="text-sm text-gray-500 mt-1">Requested by {rejectTarget.fullName}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Rejection Reason</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  placeholder="Enter the reason for rejecting this booking..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-200"
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleStatusChange(rejectTarget.id, 'Rejected', rejectReason.trim())
                  setRejectTarget(null)
                  if (selectedReservation?.id === rejectTarget.id) {
                    setSelectedReservation({ ...selectedReservation, status: 'Rejected', rejectionReason: rejectReason.trim() })
                  }
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}