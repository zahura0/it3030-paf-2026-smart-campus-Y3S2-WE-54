export default function AdminDashboard() {
  const stats = [
    { label: 'Total Students', value: '2,847', change: '+12%', up: true, icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>, color: 'bg-blue-50 text-blue-600' },
    { label: 'Pending Requests', value: '23', change: '+5', up: true, icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>, color: 'bg-amber-50 text-amber-600' },
    { label: 'Active Resources', value: '156', change: '+3', up: true, icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>, color: 'bg-green-50 text-green-600' },
    { label: 'Total Bookings', value: '1,034', change: '+8%', up: true, icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>, color: 'bg-purple-50 text-purple-600' },
  ]

  const recentRequests = [
    { name: 'Amal Perera', id: 'IT20234567', programme: 'Information Technology', status: 'Pending', avatar: 'AP' },
    { name: 'Nethmi Silva', id: 'BM20231234', programme: 'Business Management', status: 'Pending', avatar: 'NS' },
    { name: 'Kasun Jayawardena', id: 'EN20235678', programme: 'Architecture', status: 'Pending', avatar: 'KJ' },
    { name: 'Dilini Fernando', id: 'IT20239012', programme: 'Computer Science', status: 'Approved', avatar: 'DF' },
    { name: 'Ruwan Bandara', id: 'EN20233456', programme: 'Computer Science & Engineering', status: 'Rejected', avatar: 'RB' },
  ]

  const statusColor = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Approved: 'bg-green-50 text-green-700 border-green-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Dashboard</h1>
        <p className="text-sm text-primary/50 mt-1">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-light-border p-5 hover:shadow-lg hover:shadow-primary/5 transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl ${stat.color} flex items-center justify-center`}>
                {stat.icon}
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${stat.up ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="text-xs text-primary/40 mt-1 uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent account requests */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-light-border">
          <div className="flex items-center justify-between px-6 py-4 border-b border-light-border">
            <h2 className="text-base font-bold text-primary">Recent Account Requests</h2>
            <button className="text-xs font-medium text-accent-orange hover:text-accent-orange/80 transition-colors">View All</button>
          </div>
          <div className="divide-y divide-light-border">
            {recentRequests.map((req) => (
              <div key={req.id} className="flex items-center gap-4 px-6 py-4 hover:bg-light-input/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-primary/60">{req.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-primary truncate">{req.name}</p>
                  <p className="text-xs text-primary/40">{req.id} &bull; {req.programme}</p>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColor[req.status]}`}>
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-2xl border border-light-border p-6 space-y-4">
          <h2 className="text-base font-bold text-primary">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors">
              <svg className="w-5 h-5 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" /></svg>
              Review Pending Requests
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors">
              <svg className="w-5 h-5 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
              Add New Resource
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors">
              <svg className="w-5 h-5 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>
              View Reports
            </button>
          </div>

          {/* System status */}
          <div className="mt-6 pt-4 border-t border-light-border">
            <h3 className="text-xs font-semibold text-primary/40 uppercase tracking-wider mb-3">System Status</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-primary/60">Server</span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-green-600"><span className="w-2 h-2 bg-green-500 rounded-full" />Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-primary/60">Database</span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-green-600"><span className="w-2 h-2 bg-green-500 rounded-full" />Connected</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-primary/60">Storage</span>
                <span className="text-xs font-medium text-primary/50">67% used</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
