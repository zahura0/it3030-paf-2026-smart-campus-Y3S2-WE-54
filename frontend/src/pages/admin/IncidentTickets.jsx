import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { apiFetch } from '../../utils/api.js'

const statusColor = {
  OPEN: 'bg-red-50 text-red-700 border-red-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  RESOLVED: 'bg-green-50 text-green-700 border-green-200',
  CLOSED: 'bg-gray-100 text-gray-600 border-gray-200',
}

function formatStatus(status) {
  const normalized = (status || '').toUpperCase()
  if (!normalized) return 'Open'
  return normalized
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ')
}

function formatDateTime(value) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 16)
}

function isImageAttachment(url) {
  if (!url) return false
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(url)
}

export default function IncidentTickets() {
  const { token } = useAuth()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [incidents, setIncidents] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [selectedTechnicianId, setSelectedTechnicianId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAssigningTechnician, setIsAssigningTechnician] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [attachmentModalUrl, setAttachmentModalUrl] = useState('')

  useEffect(() => {
    if (!token) {
      setIncidents([])
      return
    }

    const loadIncidents = async () => {
      try {
        setIsLoading(true)
        setLoadError('')
        const res = await apiFetch('/api/incidents', { method: 'GET' }, token)
        if (!res.ok) {
          throw new Error(await res.text())
        }

        const data = await res.json()
        setIncidents(Array.isArray(data) ? data : [])
      } catch (err) {
        setIncidents([])
        setLoadError(err.message || 'Failed to load incidents')
      } finally {
        setIsLoading(false)
      }
    }

    loadIncidents()
  }, [token])

  useEffect(() => {
    if (!token) {
      setTechnicians([])
      return
    }

    const loadTechnicians = async () => {
      try {
        const res = await apiFetch('/api/incidents/technicians', { method: 'GET' }, token)
        if (!res.ok) {
          throw new Error(await res.text())
        }

        const data = await res.json()
        setTechnicians(Array.isArray(data) ? data : [])
      } catch {
        setTechnicians([])
      }
    }

    loadTechnicians()
  }, [token])

  useEffect(() => {
    if (!selectedIncident) {
      setSelectedTechnicianId('')
      return
    }

    setSelectedTechnicianId(String(selectedIncident.assignedTechnicianUserId || ''))
  }, [selectedIncident])

  const assignTechnician = async () => {
    if (!selectedIncident || !selectedTechnicianId) {
      toast.error('Please select a technician to assign.')
      return
    }

    try {
      setIsAssigningTechnician(true)
      const res = await apiFetch(
        `/api/incidents/${selectedIncident.id}/assign`,
        {
          method: 'PATCH',
          body: JSON.stringify({ technicianUserId: Number(selectedTechnicianId) }),
        },
        token,
      )

      if (!res.ok) {
        throw new Error(await res.text())
      }

      const updated = await res.json()
      setIncidents((prev) => prev.map((incident) => (incident.id === updated.id ? updated : incident)))
      setSelectedIncident(updated)
      toast.success('Technician assigned successfully.')
    } catch (err) {
      toast.error(`Failed to assign technician: ${err.message}`)
    } finally {
      setIsAssigningTechnician(false)
    }
  }

  const filtered = useMemo(() => {
    const query = search.toLowerCase()
    return incidents.filter((incident) => {
      const status = (incident.status || '').toUpperCase()
      const matchesStatus = filterStatus === 'ALL' || status === filterStatus
      const matchesSearch =
        !query ||
        (incident.studentName || '').toLowerCase().includes(query) ||
        (incident.studentId || '').toLowerCase().includes(query) ||
        (incident.resourceCode || '').toLowerCase().includes(query) ||
        (incident.resourceName || '').toLowerCase().includes(query) ||
        (incident.incidentCode || '').toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [filterStatus, incidents, search])

  const counts = useMemo(() => ({
    OPEN: incidents.filter((incident) => (incident.status || '').toUpperCase() === 'OPEN').length,
    IN_PROGRESS: incidents.filter((incident) => (incident.status || '').toUpperCase() === 'IN_PROGRESS').length,
    RESOLVED: incidents.filter((incident) => (incident.status || '').toUpperCase() === 'RESOLVED').length,
    CLOSED: incidents.filter((incident) => (incident.status || '').toUpperCase() === 'CLOSED').length,
  }), [incidents])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Incident Tickets</h1>
        <p className="text-gray-500 mt-1">Review incident reports submitted by students for approved reservations.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key: 'OPEN', label: 'Open', value: counts.OPEN, tone: 'bg-red-50 text-red-700' },
          { key: 'IN_PROGRESS', label: 'In Progress', value: counts.IN_PROGRESS, tone: 'bg-amber-50 text-amber-700' },
          { key: 'RESOLVED', label: 'Resolved', value: counts.RESOLVED, tone: 'bg-green-50 text-green-700' },
          { key: 'CLOSED', label: 'Closed', value: counts.CLOSED, tone: 'bg-gray-100 text-gray-600' },
        ].map((item) => (
          <div key={item.key} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className={`inline-flex rounded-lg px-3 py-1 text-xs font-semibold ${item.tone}`}>{item.label}</div>
            <p className="mt-3 text-2xl font-bold text-gray-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by incident code, student, or resource..."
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
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-220">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Ticket</th>
                <th className="px-5 py-3 text-left font-semibold">Student</th>
                <th className="px-5 py-3 text-left font-semibold">Resource</th>
                <th className="px-5 py-3 text-left font-semibold">Occurred At</th>
                <th className="px-5 py-3 text-left font-semibold">Reported At</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-400">Loading incidents...</td>
                </tr>
              )}
              {!isLoading && loadError && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-red-500">{loadError}</td>
                </tr>
              )}
              {!isLoading && !loadError && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-400">No incidents found</td>
                </tr>
              )}
              {!isLoading && !loadError && filtered.map((incident) => (
                <tr key={incident.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-600">{incident.incidentCode || `INC-${incident.id}`}</td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-900">{incident.studentName}</div>
                    <div className="text-xs text-gray-400">{incident.studentId}</div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="text-gray-800">{incident.resourceName}</div>
                    <div className="text-xs text-gray-400 font-mono">{incident.resourceCode}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(incident.incidentOccurredAt)}</td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(incident.reportedAt)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[(incident.status || '').toUpperCase()] || statusColor.OPEN}`}>
                      {formatStatus(incident.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => setSelectedIncident(incident)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedIncident && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedIncident(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <div>
                <p className="text-xs font-mono text-gray-400">{selectedIncident.incidentCode || `INC-${selectedIncident.id}`}</p>
                <h2 className="text-base font-bold text-gray-900 mt-1">{selectedIncident.resourceName}</h2>
              </div>
              <button onClick={() => setSelectedIncident(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[(selectedIncident.status || '').toUpperCase()] || statusColor.OPEN}`}>
                  {formatStatus(selectedIncident.status)}
                </span>
                <span className="text-xs text-gray-400">Booking {selectedIncident.bookingCode}</span>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Assign Technician</h3>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-2">
                    <select
                      value={selectedTechnicianId}
                      onChange={(e) => setSelectedTechnicianId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    >
                      <option value="">Select technician</option>
                      {technicians.map((technician) => (
                        <option key={technician.id} value={technician.id}>
                          {technician.fullName} ({technician.studentEmail})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={assignTechnician}
                      disabled={isAssigningTechnician || !selectedTechnicianId}
                      className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isAssigningTechnician ? 'Assigning...' : 'Assign'}
                    </button>
                  </div>
                  {selectedIncident.assignedTechnicianName ? (
                    <p className="mt-2 text-xs text-gray-600">
                      Currently assigned: {selectedIncident.assignedTechnicianName}
                      {selectedIncident.assignedTechnicianEmail ? ` (${selectedIncident.assignedTechnicianEmail})` : ''}
                      {selectedIncident.assignedAt ? ` on ${formatDateTime(selectedIncident.assignedAt)}` : ''}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-gray-400">No technician assigned yet.</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Student</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedIncident.studentName}</p>
                  <p className="text-xs text-gray-500 mt-1">{selectedIncident.studentId}</p>
                  <p className="text-xs text-gray-500">{selectedIncident.studentEmail}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Contact</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedIncident.contactNumber}</p>
                  <p className="text-xs text-gray-500 mt-1">{selectedIncident.faculty}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Incident Happened At</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{formatDateTime(selectedIncident.incidentOccurredAt)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Reported At</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{formatDateTime(selectedIncident.reportedAt)}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-700 leading-relaxed">
                  {selectedIncident.description}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Attachment</h3>
                {selectedIncident.attachmentUrl ? (
                  <button
                    onClick={() => setAttachmentModalUrl(selectedIncident.attachmentUrl)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/8 text-primary text-sm font-semibold hover:bg-primary/12 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V11.25m-7.5-7.5H21m0 0v7.5m0-7.5L10.5 14.25" /></svg>
                    View Attachment
                  </button>
                ) : (
                  <p className="text-sm text-gray-400">No attachment uploaded.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {attachmentModalUrl && (
        <div className="fixed inset-0 bg-black/55 z-60 flex items-center justify-center p-4" onClick={() => setAttachmentModalUrl('')}>
          <div className="bg-white rounded-2xl shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Incident Attachment Preview</h3>
              <button onClick={() => setAttachmentModalUrl('')} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-4 bg-gray-50 h-[75vh] overflow-auto flex items-center justify-center">
              {isImageAttachment(attachmentModalUrl) ? (
                <img src={attachmentModalUrl} alt="Incident attachment" className="max-h-full max-w-full object-contain rounded-lg" />
              ) : (
                <iframe title="Incident attachment preview" src={attachmentModalUrl} className="w-full h-full rounded-lg border border-gray-200 bg-white" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
