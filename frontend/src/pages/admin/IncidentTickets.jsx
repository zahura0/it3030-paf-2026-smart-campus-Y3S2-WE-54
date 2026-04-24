import { useState, useEffect } from 'react'
import { apiFetch } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'

const technicians = [
  { id: 'TECH-001', name: 'Ruwan Jayasekara', specialty: 'IT Hardware' },
  { id: 'TECH-002', name: 'Chamara Peris', specialty: 'Electrical / AV' },
  { id: 'TECH-003', name: 'Nimal Bandara', specialty: 'Furniture & Facilities' },
]

export default function IncidentTickets() {
  const { token } = useAuth()
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('All')
  const [newNote, setNewNote] = useState('')

  useEffect(() => {
    fetchIncidents()
  }, [])

  const fetchIncidents = async () => {
    try {
      setLoading(true)
      const response = await apiFetch('/api/incidents', {}, token)
      if (response.ok) {
        const data = await response.json()
        setIncidents(data)
      } else {
        setError('Failed to fetch incidents')
      }
    } catch (err) {
      setError('Error fetching incidents')
    } finally {
      setLoading(false)
    }
  }

  const filtered = incidents.filter((t) => {
    const q = search.toLowerCase()
    const matchSearch =
      t.studentName.toLowerCase().includes(q) ||
      t.studentId.toLowerCase().includes(q) ||
      t.resourceId.toLowerCase().includes(q) ||
      t.resourceName.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || t.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateStatus = async (id, newStatus) => {
    try {
      const response = await apiFetch(`/api/incidents/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      }, token)
      if (response.ok) {
        setIncidents(incidents.map((t) => (t.id === id ? { ...t, status: newStatus } : t)))
        if (selectedIncident?.id === id) setSelectedIncident((prev) => ({ ...prev, status: newStatus }))
      }
    } catch (err) {
      console.error('Error updating status:', err)
    }
  }

  const assignTechnician = async (id, techId) => {
    try {
      const response = await apiFetch(`/api/incidents/${id}/technician`, {
        method: 'PUT',
        body: JSON.stringify({ technicianId: techId })
      }, token)
      if (response.ok) {
        const tech = technicians.find((t) => t.id === techId)
        setIncidents(incidents.map((t) => (t.id === id ? { ...t, assignedTechnician: techId } : t)))
        if (selectedIncident?.id === id) setSelectedIncident((prev) => ({ ...prev, assignedTechnician: techId }))
      }
    } catch (err) {
      console.error('Error assigning technician:', err)
    }
  }

  const addTechnicianNote = async (id) => {
    if (!newNote.trim()) return
    try {
      const tech = technicians.find((t) => t.id === selectedIncident.assignedTechnician)
      const entry = { 
        author: tech?.name || 'Admin', 
        note: newNote.trim(),
        date: new Date().toISOString()
      }
      
      const response = await apiFetch(`/api/incidents/${id}/notes`, {
        method: 'POST',
        body: JSON.stringify(entry)
      }, token)
      
      if (response.ok) {
        setIncidents(incidents.map((t) => (t.id === id ? { ...t, technicianNotes: [...t.technicianNotes, entry] } : t)))
        setSelectedIncident((prev) => ({ ...prev, technicianNotes: [...prev.technicianNotes, entry] }))
        setNewNote('')
      }
    } catch (err) {
      console.error('Error adding note:', err)
    }
  }

  const openCount = incidents.filter((t) => t.status === 'Open').length
  const inProgressCount = incidents.filter((t) => t.status === 'In Progress').length
  const resolvedCount = incidents.filter((t) => t.status === 'Resolved').length
  const closedCount = incidents.filter((t) => t.status === 'Closed').length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading incidents...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-10">
          <p className="text-red-500">{error}</p>
          <button onClick={fetchIncidents} className="mt-2 px-4 py-2 bg-primary text-white rounded-lg">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Incident Tickets</h1>
        <p className="text-gray-500 mt-1">Manage damage reports and incident tickets raised by students</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{openCount}</p>
            <p className="text-xs text-gray-500">Open</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{inProgressCount}</p>
            <p className="text-xs text-gray-500">In Progress</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{resolvedCount}</p>
            <p className="text-xs text-gray-500">Resolved</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0 2.25-2.25M12 13.875V7.5m0 0H9.75m2.25 0h2.25" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{closedCount}</p>
            <p className="text-xs text-gray-500">Closed</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by student name, ID, or resource ID..."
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
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Incident Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Ticket</th>
                <th className="px-5 py-3 text-left font-semibold">Student</th>
                <th className="px-5 py-3 text-left font-semibold">Resource</th>
                <th className="px-5 py-3 text-left font-semibold">Type</th>
                <th className="px-5 py-3 text-left font-semibold">Severity</th>
                <th className="px-5 py-3 text-left font-semibold hidden lg:table-cell">Assigned To</th>
                <th className="px-5 py-3 text-left font-semibold">Date</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">No incidents found</td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-gray-600">INC-{String(t.id).padStart(4, '0')}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-900">{t.studentName}</div>
                      <div className="text-xs text-gray-400">{t.studentId}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-gray-800">{t.resourceName}</div>
                      <div className="text-xs text-gray-400 font-mono">{t.resourceId}</div>
                    </td>
                    <td className="px-5 py-3 text-gray-700">{t.incidentType}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${severityColor[t.severity]}`}>
                        {t.severity}
                      </span>
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      {t.assignedTechnician ? (
                        <div>
                          <div className="text-xs font-medium text-gray-800">{technicians.find((tc) => tc.id === t.assignedTechnician)?.name}</div>
                          <div className="text-[10px] text-gray-400">{technicians.find((tc) => tc.id === t.assignedTechnician)?.specialty}</div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{t.reportedDate}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[t.status]}`}>
                        {t.status === 'InProgress' ? 'In Progress' : t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => setSelectedIncident(t)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        >
                          View
                        </button>
                        {t.status === 'Open' && (
                          <button
                            onClick={() => updateStatus(t.id, 'InProgress')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors"
                          >
                            Start
                          </button>
                        )}
                        {t.status === 'InProgress' && (
                          <button
                            onClick={() => updateStatus(t.id, 'Resolved')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                          >
                            Resolve
                          </button>
                        )}
                        {t.status === 'Resolved' && (
                          <button
                            onClick={() => updateStatus(t.id, 'Closed')}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                          >
                            Close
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

      {/* Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedIncident(null)}>
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-gray-500">INC-{String(selectedIncident.id).padStart(4, '0')}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[selectedIncident.status]}`}>
                    {selectedIncident.status === 'InProgress' ? 'In Progress' : selectedIncident.status}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${severityColor[selectedIncident.severity]}`}>
                  {selectedIncident.severity}
                </span>
              </div>
              <button onClick={() => setSelectedIncident(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-5">
              {/* Student Details */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Student Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Full Name</p>
                    <p className="text-sm font-medium text-gray-900">{selectedIncident.studentName}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Student ID</p>
                    <p className="text-sm font-medium text-gray-900">{selectedIncident.studentId}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="text-sm font-medium text-gray-900">{selectedIncident.studentEmail}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Faculty</p>
                    <p className="text-sm font-medium text-gray-900">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${facultyBadge[selectedIncident.faculty]}`}>{selectedIncident.faculty}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Resource Details */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Resource Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Resource ID</p>
                    <p className="text-sm font-medium font-mono text-gray-900">{selectedIncident.resourceId}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Resource Name</p>
                    <p className="text-sm font-medium text-gray-900">{selectedIncident.resourceName}</p>
                  </div>
                </div>
              </div>

              {/* Incident Details */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Incident Details</h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400">Type:</span>
                    <span className="font-medium text-gray-800">{selectedIncident.incidentType}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400">Reported:</span>
                    <span className="font-medium text-gray-800">{selectedIncident.reportedDate}</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-gray-400 text-sm mb-1">Description:</p>
                    <p className="text-sm text-gray-800 leading-relaxed">{selectedIncident.description}</p>
                  </div>
                </div>
              </div>

              {/* Attached Images */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Attached Evidence ({selectedIncident.images.length})</h3>
                <div className="grid grid-cols-3 gap-3">
                  {selectedIncident.images.map((img, i) => (
                    <div key={i} className="bg-gray-100 rounded-lg aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-200">
                      <svg className="w-8 h-8 text-gray-300 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" /></svg>
                      <span className="text-xs text-gray-400 px-2 text-center truncate w-full">{img}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technician Assignment */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Technician Assignment</h3>
                <div className="bg-gray-50 rounded-lg p-3">
                  <select
                    value={selectedIncident.assignedTechnician || ''}
                    onChange={(e) => assignTechnician(selectedIncident.id, e.target.value || null)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="">— Select Technician —</option>
                    {technicians.map((tc) => (
                      <option key={tc.id} value={tc.id}>{tc.name} ({tc.specialty})</option>
                    ))}
                  </select>
                  {selectedIncident.assignedTechnician && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-cyan-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-cyan-700">
                          {technicians.find((tc) => tc.id === selectedIncident.assignedTechnician)?.name?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {technicians.find((tc) => tc.id === selectedIncident.assignedTechnician)?.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {technicians.find((tc) => tc.id === selectedIncident.assignedTechnician)?.specialty}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Technician Update Log */}
              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">
                  Technician Updates ({selectedIncident.technicianNotes.length})
                </h3>
                {selectedIncident.technicianNotes.length > 0 ? (
                  <div className="space-y-2 mb-3">
                    {selectedIncident.technicianNotes.map((note, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3 border-l-3 border-cyan-400">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-gray-700">{note.author}</span>
                          <span className="text-[10px] text-gray-400">{note.date}</span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{note.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic mb-3">No technician updates yet</p>
                )}
                {selectedIncident.assignedTechnician && selectedIncident.status !== 'Closed' && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add technician update note..."
                      className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      onKeyDown={(e) => e.key === 'Enter' && addTechnicianNote(selectedIncident.id)}
                    />
                    <button
                      onClick={() => addTechnicianNote(selectedIncident.id)}
                      className="px-3 py-2 rounded-lg text-sm font-medium bg-cyan-600 text-white hover:bg-cyan-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>

              {/* Status Actions */}
              <div className="flex gap-2 pt-2">
                {selectedIncident.status === 'Open' && (
                  <button
                    onClick={() => updateStatus(selectedIncident.id, 'InProgress')}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 transition-colors"
                  >
                    Mark In Progress
                  </button>
                )}
                {selectedIncident.status === 'InProgress' && (
                  <button
                    onClick={() => updateStatus(selectedIncident.id, 'Resolved')}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors"
                  >
                    Mark Resolved
                  </button>
                )}
                {selectedIncident.status === 'Resolved' && (
                  <button
                    onClick={() => updateStatus(selectedIncident.id, 'Closed')}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-600 text-white hover:bg-gray-700 transition-colors"
                  >
                    Close Ticket
                  </button>
                )}
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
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
