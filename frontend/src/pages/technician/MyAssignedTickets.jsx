import { useState } from 'react'

const allTickets = [
  { id: 'INC-001', title: 'Projector malfunction in LT-301', location: 'Lecture Theater 301, Block A', severity: 'High', status: 'In Progress', reportedBy: 'Kasun Perera', reportedAt: '2026-04-07 09:15', category: 'AV Equipment', description: 'The projector in LT-301 is flickering intermittently and eventually shuts off after 10 minutes of use. Students cannot view lecture slides.', notes: [{ date: '2026-04-07 10:00', author: 'Ruwan Jayasekara', note: 'Inspected — lamp replacement needed, ordered parts' }] },
  { id: 'INC-004', title: 'Network switch failure — Lab 2', location: 'Computer Lab 2, Block B', severity: 'Critical', status: 'Open', reportedBy: 'Dr. Sampath Wickrama', reportedAt: '2026-04-08 07:30', category: 'Networking', description: 'All 40 workstations in Lab 2 lost network connectivity. The main network switch is unresponsive with no indicator lights.', notes: [] },
  { id: 'INC-006', title: 'AC unit not cooling — Room 105', location: 'Room 105, Block C', severity: 'Medium', status: 'In Progress', reportedBy: 'Nimali Fernando', reportedAt: '2026-04-06 14:20', category: 'HVAC', description: 'AC unit blowing warm air. Room temperature rising above 30°C making it uncomfortable for lectures.', notes: [{ date: '2026-04-06 16:00', author: 'Ruwan Jayasekara', note: 'Checked refrigerant levels — scheduling top-up' }, { date: '2026-04-07 11:00', author: 'Ruwan Jayasekara', note: 'Refrigerant recharged, monitoring temperature' }] },
  { id: 'INC-008', title: 'Broken door lock — Server Room', location: 'Server Room, Block A Basement', severity: 'Critical', status: 'Open', reportedBy: 'Admin User', reportedAt: '2026-04-08 08:00', category: 'Access & Security', description: 'Electronic door lock on the server room is not responding to keycards. Door is currently propped open — security risk.', notes: [] },
  { id: 'INC-009', title: 'Flickering lights — Corridor B2', location: 'Corridor, Block B 2nd Floor', severity: 'Low', status: 'In Progress', reportedBy: 'Tharindu Silva', reportedAt: '2026-04-05 11:45', category: 'Electrical', description: 'Multiple fluorescent lights flickering in the Block B second-floor corridor.', notes: [{ date: '2026-04-05 14:00', author: 'Ruwan Jayasekara', note: 'Ballast issue identified, replacement scheduled' }] },
  { id: 'INC-011', title: 'Water leak in restroom — Block C', location: 'Restroom, Block C Ground Floor', severity: 'High', status: 'Open', reportedBy: 'Sachini Wijesinghe', reportedAt: '2026-04-08 06:50', category: 'Plumbing', description: 'Water continuously dripping from ceiling in men\'s restroom. Possible pipe leak from floor above.', notes: [] },
  { id: 'INC-002', title: 'Power outlet sparking — Lab 3', location: 'Lab 3, Block A', severity: 'High', status: 'Resolved', reportedBy: 'Dilini Jayawardena', reportedAt: '2026-04-04 15:30', category: 'Electrical', description: 'Outlet near workstation 12 sparking when any plug inserted.', notes: [{ date: '2026-04-04 16:00', author: 'Ruwan Jayasekara', note: 'Isolated circuit, replaced faulty outlet' }, { date: '2026-04-06 09:00', author: 'Ruwan Jayasekara', note: 'Verified fix — circuit tested OK' }] },
  { id: 'INC-003', title: 'Smartboard calibration off', location: 'Room 204, Block B', severity: 'Low', status: 'Resolved', reportedBy: 'Amith Rathnayake', reportedAt: '2026-04-03 10:00', category: 'AV Equipment', description: 'Touch input on smartboard is offset by ~2 inches.', notes: [{ date: '2026-04-05 11:00', author: 'Ruwan Jayasekara', note: 'Recalibrated touch sensor, tested with multiple inputs' }] },
]

const severityColor = {
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-green-50 text-green-700 border-green-200',
}

const statusColor = {
  Open: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  Resolved: 'bg-green-50 text-green-700 border-green-200',
}

const categoryIcon = {
  'AV Equipment': '📽️',
  Networking: '🌐',
  HVAC: '❄️',
  'Access & Security': '🔒',
  Electrical: '⚡',
  Plumbing: '🔧',
  Equipment: '🖨️',
}

export default function MyAssignedTickets() {
  const [tickets, setTickets] = useState(allTickets)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Active')
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [newNote, setNewNote] = useState('')

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase()
    const matchSearch = t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.location.toLowerCase().includes(q)
    if (filterStatus === 'Active') return matchSearch && t.status !== 'Resolved'
    if (filterStatus === 'Resolved') return matchSearch && t.status === 'Resolved'
    return matchSearch
  })

  const updateStatus = (id, newStatus) => {
    setTickets(tickets.map((t) => (t.id === id ? { ...t, status: newStatus } : t)))
    if (selectedTicket?.id === id) setSelectedTicket({ ...selectedTicket, status: newStatus })
  }

  const addNote = (id) => {
    if (!newNote.trim()) return
    const note = { date: '2026-04-08 ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), author: 'Ruwan Jayasekara', note: newNote.trim() }
    setTickets(tickets.map((t) => (t.id === id ? { ...t, notes: [...t.notes, note] } : t)))
    if (selectedTicket?.id === id) setSelectedTicket({ ...selectedTicket, notes: [...selectedTicket.notes, note] })
    setNewNote('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Assigned Tickets</h1>
        <p className="text-gray-500 mt-1">View and manage all incident tickets assigned to you</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by ticket ID, title, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:border-cyan-300"
          />
        </div>
        <div className="flex gap-1 bg-gray-50 rounded-lg p-1">
          {['Active', 'Resolved', 'All'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filterStatus === s ? 'bg-cyan-600 text-white shadow-sm' : 'text-gray-500 hover:text-cyan-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm py-12 text-center">
            <p className="text-sm text-gray-400">No tickets found</p>
          </div>
        ) : (
          filtered.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => { setSelectedTicket(ticket); setNewNote('') }}
              className={`bg-white rounded-xl border shadow-sm p-5 cursor-pointer hover:shadow-md transition-all ${
                ticket.severity === 'Critical' ? 'border-red-200 border-l-4 border-l-red-500' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1.5">
                    <span className="text-xs font-mono font-semibold text-gray-400">{ticket.id}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${severityColor[ticket.severity]}`}>{ticket.severity}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor[ticket.status]}`}>{ticket.status}</span>
                    <span className="text-xs text-gray-400">{categoryIcon[ticket.category]} {ticket.category}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">{ticket.title}</h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-1">{ticket.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
                      {ticket.location}
                    </span>
                    <span>By {ticket.reportedBy}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-gray-400">{ticket.reportedAt}</p>
                  <p className="text-[10px] text-cyan-600 mt-1">{ticket.notes.length} update{ticket.notes.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedTicket(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-semibold text-gray-500">{selectedTicket.id}</span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${severityColor[selectedTicket.severity]}`}>{selectedTicket.severity}</span>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Title & Description */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusColor[selectedTicket.status]}`}>{selectedTicket.status}</span>
                </div>
                <h2 className="text-base font-bold text-gray-900">{selectedTicket.title}</h2>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{selectedTicket.description}</p>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Location</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedTicket.location}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Category</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{categoryIcon[selectedTicket.category]} {selectedTicket.category}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Reported By</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedTicket.reportedBy}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Reported At</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedTicket.reportedAt}</p>
                </div>
              </div>

              {/* Update Log */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Update Log ({selectedTicket.notes.length})</h3>
                {selectedTicket.notes.length > 0 ? (
                  <div className="space-y-2">
                    {selectedTicket.notes.map((n, i) => (
                      <div key={i} className="bg-cyan-50/50 rounded-lg p-3 border-l-3 border-cyan-400">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-gray-700">{n.author}</span>
                          <span className="text-[10px] text-gray-400">{n.date}</span>
                        </div>
                        <p className="text-sm text-gray-700">{n.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No updates yet</p>
                )}
              </div>

              {/* Add Note */}
              {selectedTicket.status !== 'Resolved' && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Add Update</h3>
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Describe what you did or found..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:border-cyan-300 resize-none"
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addNote(selectedTicket.id) } }}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <button className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" /></svg>
                      Attach Photo
                    </button>
                    <button
                      onClick={() => addNote(selectedTicket.id)}
                      disabled={!newNote.trim()}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-600 text-white hover:bg-cyan-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Submit Update
                    </button>
                  </div>
                </div>
              )}

              {/* Status Actions */}
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                {selectedTicket.status === 'Open' && (
                  <button
                    onClick={() => updateStatus(selectedTicket.id, 'In Progress')}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors"
                  >
                    Start Working
                  </button>
                )}
                {selectedTicket.status === 'In Progress' && (
                  <button
                    onClick={() => updateStatus(selectedTicket.id, 'Resolved')}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                  >
                    Mark as Resolved
                  </button>
                )}
                {selectedTicket.status === 'Resolved' && (
                  <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-50 text-green-700 text-sm font-semibold">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                    Resolved
                  </div>
                )}
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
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
