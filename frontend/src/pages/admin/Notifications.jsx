import { useState } from 'react'

const sampleNotifications = [
  { id: 1, title: 'Booking Approved', message: 'Your booking BK-0002 for Seminar Hall 02 on 2026-04-10 has been approved.', recipient: 'Nimali Fernando (BM20200089)', type: 'Booking', channel: 'Email', sentAt: '2026-04-06 09:20', status: 'Delivered' },
  { id: 2, title: 'Account Approved', message: 'Your CampusOPS account has been approved. You can now log in and start using the platform.', recipient: 'Tharindu Silva (EN20200032)', type: 'Account', channel: 'Email', sentAt: '2026-04-06 10:00', status: 'Delivered' },
  { id: 3, title: 'Incident Update', message: 'Incident INC-0002 has been assigned to technician Ruwan Jayasekara. Expected resolution: 2 business days.', recipient: 'Nimali Fernando (BM20200089)', type: 'Incident', channel: 'In-App', sentAt: '2026-04-07 14:30', status: 'Delivered' },
  { id: 4, title: 'Schedule Conflict Alert', message: 'Your booking BK-0004 conflicts with BK-0005 for Computer Lab 01 on 2026-04-10 10:00–12:00. Please contact admin.', recipient: 'Dilini Jayawardena (IT20200201)', type: 'Booking', channel: 'Email', sentAt: '2026-04-07 11:05', status: 'Delivered' },
  { id: 5, title: 'Maintenance Scheduled', message: 'Conference Room B will be under maintenance from 2026-04-08 to 2026-04-12. Existing bookings have been rescheduled.', recipient: 'All Users', type: 'System', channel: 'Broadcast', sentAt: '2026-04-05 08:00', status: 'Delivered' },
  { id: 6, title: 'Account Rejected', message: 'Your CampusOPS account application has been rejected. Reason: Invalid student ID document. Please re-apply.', recipient: 'Dilini Jayawardena (IT20200201)', type: 'Account', channel: 'Email', sentAt: '2026-04-04 16:00', status: 'Delivered' },
  { id: 7, title: 'New Incident Reported', message: 'A new high-severity incident INC-0005 has been reported for Lecture Hall C Audio System.', recipient: 'Admin Team', type: 'Incident', channel: 'In-App', sentAt: '2026-04-08 09:15', status: 'Read' },
  { id: 8, title: 'Booking Reminder', message: 'Reminder: You have a booking for Network Lab tomorrow 2026-04-08 10:00–12:00.', recipient: 'Kasun Perera (IT20200145)', type: 'Booking', channel: 'Email', sentAt: '2026-04-07 18:00', status: 'Failed', failReason: 'Email bounce – mailbox full' },
  { id: 9, title: 'Role Updated', message: 'Your role has been updated to Technician.', recipient: 'Sachini Wijesinghe (IT20200178)', type: 'Account', channel: 'In-App', sentAt: '2026-04-08 11:00', status: 'Pending' },
]

const typeColor = {
  Booking: 'bg-blue-50 text-blue-700',
  Account: 'bg-purple-50 text-purple-700',
  Incident: 'bg-amber-50 text-amber-700',
  System: 'bg-gray-100 text-gray-700',
}

const channelColor = {
  Email: 'bg-cyan-50 text-cyan-700',
  'In-App': 'bg-green-50 text-green-700',
  Broadcast: 'bg-orange-50 text-orange-700',
}

const statusColor = {
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Read: 'bg-blue-50 text-blue-700 border-blue-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
}

export default function Notifications() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [selectedNotification, setSelectedNotification] = useState(null)

  const filtered = sampleNotifications.filter((n) => {
    const q = search.toLowerCase()
    const matchSearch =
      n.title.toLowerCase().includes(q) ||
      n.recipient.toLowerCase().includes(q) ||
      n.message.toLowerCase().includes(q)
    const matchType = filterType === 'All' || n.type === filterType
    return matchSearch && matchType
  })

  const deliveredCount = sampleNotifications.filter((n) => n.status === 'Delivered').length
  const pendingCount = sampleNotifications.filter((n) => n.status === 'Pending').length
  const failedCount = sampleNotifications.filter((n) => n.status === 'Failed').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">Notification log, delivery status, and broadcast management</p>
        </div>
        <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Send Broadcast
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{deliveredCount}</p>
            <p className="text-xs text-gray-500">Delivered</p>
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
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{failedCount}</p>
            <p className="text-xs text-gray-500">Failed</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search notifications by title, recipient, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        >
          <option value="All">All Types</option>
          <option value="Booking">Booking</option>
          <option value="Account">Account</option>
          <option value="Incident">Incident</option>
          <option value="System">System</option>
        </select>
      </div>

      {/* Notification Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Notification</th>
                <th className="px-5 py-3 text-left font-semibold">Recipient</th>
                <th className="px-5 py-3 text-left font-semibold">Type</th>
                <th className="px-5 py-3 text-left font-semibold">Channel</th>
                <th className="px-5 py-3 text-left font-semibold">Sent At</th>
                <th className="px-5 py-3 text-left font-semibold">Status</th>
                <th className="px-5 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No notifications found</td></tr>
              ) : (
                filtered.map((n) => (
                  <tr key={n.id} className={`hover:bg-gray-50/60 transition-colors ${n.status === 'Failed' ? 'bg-red-50/20' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-900">{n.title}</div>
                      <div className="text-xs text-gray-400 truncate max-w-60">{n.message}</div>
                    </td>
                    <td className="px-5 py-3 text-gray-700 text-xs">{n.recipient}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[n.type]}`}>{n.type}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${channelColor[n.channel]}`}>{n.channel}</span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap text-xs">{n.sentAt}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[n.status]}`}>{n.status}</span>
                      {n.failReason && <div className="text-[10px] text-red-500 mt-0.5">{n.failReason}</div>}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => setSelectedNotification(n)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        >
                          View
                        </button>
                        {n.status === 'Failed' && (
                          <button className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors">
                            Retry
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

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedNotification(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-base font-bold text-gray-900">{selectedNotification.title}</h2>
                <div className="flex gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[selectedNotification.type]}`}>{selectedNotification.type}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${channelColor[selectedNotification.channel]}`}>{selectedNotification.channel}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${statusColor[selectedNotification.status]}`}>{selectedNotification.status}</span>
                </div>
              </div>
              <button onClick={() => setSelectedNotification(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Recipient</p>
                  <p className="text-sm font-medium text-gray-900">{selectedNotification.recipient}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Sent At</p>
                  <p className="text-sm font-medium text-gray-900">{selectedNotification.sentAt}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Message Content</p>
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-800 leading-relaxed">
                  {selectedNotification.message}
                </div>
              </div>
              {selectedNotification.failReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-xs font-semibold text-red-700 mb-1">Delivery Failure</p>
                  <p className="text-xs text-red-600">{selectedNotification.failReason}</p>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                {selectedNotification.status === 'Failed' && (
                  <button className="px-4 py-2 rounded-lg text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 transition-colors">
                    Retry Send
                  </button>
                )}
                <button onClick={() => setSelectedNotification(null)} className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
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
