import { useState } from 'react'

const myTickets = [
  { id: 'INC-001', title: 'Projector malfunction in LT-301', location: 'Lecture Theater 301, Block A', severity: 'High', status: 'In Progress', reportedBy: 'Kasun Perera', reportedAt: '2026-04-07 09:15', category: 'AV Equipment', notes: [{ date: '2026-04-07 10:00', note: 'Inspected — lamp replacement needed, ordered parts' }] },
  { id: 'INC-004', title: 'Network switch failure — Lab 2', location: 'Computer Lab 2, Block B', severity: 'Critical', status: 'Open', reportedBy: 'Dr. Sampath Wickrama', reportedAt: '2026-04-08 07:30', category: 'Networking', notes: [] },
  { id: 'INC-006', title: 'AC unit not cooling — Room 105', location: 'Room 105, Block C', severity: 'Medium', status: 'In Progress', reportedBy: 'Nimali Fernando', reportedAt: '2026-04-06 14:20', category: 'HVAC', notes: [{ date: '2026-04-06 16:00', note: 'Checked refrigerant levels — scheduling top-up' }, { date: '2026-04-07 11:00', note: 'Refrigerant recharged, monitoring temperature' }] },
  { id: 'INC-008', title: 'Broken door lock — Server Room', location: 'Server Room, Block A Basement', severity: 'Critical', status: 'Open', reportedBy: 'Admin User', reportedAt: '2026-04-08 08:00', category: 'Access & Security', notes: [] },
  { id: 'INC-009', title: 'Flickering lights — Corridor B2', location: 'Corridor, Block B 2nd Floor', severity: 'Low', status: 'In Progress', reportedBy: 'Tharindu Silva', reportedAt: '2026-04-05 11:45', category: 'Electrical', notes: [{ date: '2026-04-05 14:00', note: 'Ballast issue identified, replacement scheduled' }] },
  { id: 'INC-011', title: 'Water leak in restroom — Block C', location: 'Restroom, Block C Ground Floor', severity: 'High', status: 'Open', reportedBy: 'Sachini Wijesinghe', reportedAt: '2026-04-08 06:50', category: 'Plumbing', notes: [] },
]

const completedTickets = [
  { id: 'INC-002', title: 'Power outlet sparking — Lab 3', location: 'Lab 3, Block A', severity: 'High', status: 'Resolved', category: 'Electrical', resolvedAt: '2026-04-06' },
  { id: 'INC-003', title: 'Smartboard calibration off', location: 'Room 204, Block B', severity: 'Low', status: 'Resolved', category: 'AV Equipment', resolvedAt: '2026-04-05' },
  { id: 'INC-005', title: 'Printer jam — Library', location: 'Library, Ground Floor', severity: 'Low', status: 'Resolved', category: 'Equipment', resolvedAt: '2026-04-04' },
]

const scheduleToday = [
  { time: '09:00', task: 'Inspect server room lock (INC-008)', priority: 'Critical', type: 'Repair' },
  { time: '10:30', task: 'Network switch replacement parts pickup', priority: 'Critical', type: 'Logistics' },
  { time: '11:30', task: 'Lab 2 network switch installation (INC-004)', priority: 'Critical', type: 'Repair' },
  { time: '14:00', task: 'AC temperature check — Room 105 (INC-006)', priority: 'Medium', type: 'Follow-up' },
  { time: '15:30', task: 'Corridor B2 light ballast replacement (INC-009)', priority: 'Low', type: 'Repair' },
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

const priorityDot = {
  Critical: 'bg-red-500',
  High: 'bg-orange-500',
  Medium: 'bg-amber-500',
  Low: 'bg-green-500',
}

export default function TechnicianDashboard() {
  const [selectedTicket, setSelectedTicket] = useState(null)

  const openCount = myTickets.filter((t) => t.status === 'Open').length
  const inProgressCount = myTickets.filter((t) => t.status === 'In Progress').length
  const criticalCount = myTickets.filter((t) => t.severity === 'Critical').length

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Good morning, Ruwan 👋</h1>
        <p className="text-gray-500 mt-1">You have <span className="font-semibold text-red-600">{criticalCount} critical</span> and <span className="font-semibold text-orange-600">{openCount} open</span> tickets awaiting your attention</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{openCount}</p>
            <p className="text-xs text-gray-400">Open</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{inProgressCount}</p>
            <p className="text-xs text-gray-400">In Progress</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{criticalCount}</p>
            <p className="text-xs text-gray-400">Critical</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{completedTickets.length}</p>
            <p className="text-xs text-gray-400">Resolved (week)</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Tickets — takes 2 cols */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-gray-900">Active Tickets</h2>
          {myTickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => setSelectedTicket(ticket)}
              className={`bg-white rounded-xl border shadow-sm p-4 cursor-pointer hover:shadow-md transition-all ${
                ticket.severity === 'Critical' ? 'border-red-200 border-l-4 border-l-red-500' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-400">{ticket.id}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${severityColor[ticket.severity]}`}>{ticket.severity}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor[ticket.status]}`}>{ticket.status}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">{ticket.title}</h3>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
                      {ticket.location}
                    </span>
                    <span>{categoryIcon[ticket.category]} {ticket.category}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-gray-400">{ticket.reportedAt}</p>
                  {ticket.notes.length > 0 && (
                    <p className="text-[10px] text-cyan-600 mt-1">{ticket.notes.length} update{ticket.notes.length > 1 ? 's' : ''}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Today's Schedule */}
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-3">Today's Schedule</h2>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
              {scheduleToday.map((item, i) => (
                <div key={i} className="px-4 py-3 flex items-start gap-3">
                  <div className="text-center shrink-0 pt-0.5">
                    <p className="text-xs font-bold text-gray-900">{item.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`w-2 h-2 rounded-full ${priorityDot[item.priority]}`} />
                      <span className="text-[10px] text-gray-400 uppercase font-medium">{item.type}</span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed">{item.task}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recently Resolved */}
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-3">Recently Resolved</h2>
            <div className="space-y-2">
              {completedTickets.map((t) => (
                <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-400">{t.id}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-green-50 text-green-700 border-green-200">Resolved</span>
                  </div>
                  <p className="text-xs font-medium text-gray-800">{t.title}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{t.location} &middot; {t.resolvedAt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedTicket(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono font-semibold text-gray-500">{selectedTicket.id}</span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${severityColor[selectedTicket.severity]}`}>{selectedTicket.severity}</span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusColor[selectedTicket.status]}`}>{selectedTicket.status}</span>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              <div>
                <h2 className="text-base font-bold text-gray-900">{selectedTicket.title}</h2>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
                    {selectedTicket.location}
                  </span>
                  <span>{categoryIcon[selectedTicket.category]} {selectedTicket.category}</span>
                  <span>Reported by {selectedTicket.reportedBy}</span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Reported At</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{selectedTicket.reportedAt}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Category</p>
                  <p className="text-sm font-medium text-gray-800 mt-0.5">{categoryIcon[selectedTicket.category]} {selectedTicket.category}</p>
                </div>
              </div>

              {/* Update Log */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Your Updates ({selectedTicket.notes.length})</h3>
                {selectedTicket.notes.length > 0 ? (
                  <div className="space-y-2">
                    {selectedTicket.notes.map((n, i) => (
                      <div key={i} className="bg-cyan-50/50 rounded-lg p-3 border-l-3 border-cyan-400">
                        <p className="text-[10px] text-gray-400 mb-1">{n.date}</p>
                        <p className="text-sm text-gray-700">{n.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No updates yet — add your first note below</p>
                )}
              </div>

              {/* Quick Add Note */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Add Update</h3>
                <textarea
                  placeholder="Describe what you did or found..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:border-cyan-300 resize-none"
                />
                <div className="flex items-center justify-between mt-2">
                  <div className="flex gap-2">
                    <button className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" /></svg>
                      Attach Photo
                    </button>
                  </div>
                  <button className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-600 text-white hover:bg-cyan-700 transition-colors">
                    Submit Update
                  </button>
                </div>
              </div>

              {/* Status Action */}
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                {selectedTicket.status === 'Open' && (
                  <button className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors">
                    Start Working
                  </button>
                )}
                {selectedTicket.status === 'In Progress' && (
                  <button className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors">
                    Mark as Resolved
                  </button>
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
