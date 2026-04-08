import { useState } from 'react'

const sampleStudents = [
  { id: 1, fullName: 'Kasun Perera', studentEmail: 'kasun.perera@campus.edu', studentId: 'IT20200145', contactNumber: '0771234567', faculty: 'Faculty of Computing', programme: 'BSc (Hons) in Information Technology', status: 'Pending', appliedDate: '2026-04-06' },
  { id: 2, fullName: 'Nimali Fernando', studentEmail: 'nimali.fernando@campus.edu', studentId: 'BM20200089', contactNumber: '0769876543', faculty: 'Faculty of Business', programme: 'BSc (Hons) in Business Management', status: 'Approved', appliedDate: '2026-04-04' },
  { id: 3, fullName: 'Tharindu Silva', studentEmail: 'tharindu.silva@campus.edu', studentId: 'EN20200032', contactNumber: '0751122334', faculty: 'Faculty of Engineering', programme: 'BSc (Hons) in Computer Science & Engineering', status: 'Pending', appliedDate: '2026-04-07' },
  { id: 4, fullName: 'Dilini Jayawardena', studentEmail: 'dilini.j@campus.edu', studentId: 'IT20200201', contactNumber: '0782233445', faculty: 'Faculty of Computing', programme: 'BSc (Hons) in Cyber Security', status: 'Rejected', appliedDate: '2026-04-02' },
  { id: 5, fullName: 'Ravindu Bandara', studentEmail: 'ravindu.b@campus.edu', studentId: 'BM20200115', contactNumber: '0713344556', faculty: 'Faculty of Business', programme: 'BSc (Hons) in Hotel Management', status: 'Approved', appliedDate: '2026-04-03' },
  { id: 6, fullName: 'Sachini Wijesinghe', studentEmail: 'sachini.w@campus.edu', studentId: 'IT20200178', contactNumber: '0724455667', faculty: 'Faculty of Computing', programme: 'BSc (Hons) in Software Engineering', status: 'Pending', appliedDate: '2026-04-08' },
  { id: 7, fullName: 'Amith Rathnayake', studentEmail: 'amith.r@campus.edu', studentId: 'EN20200055', contactNumber: '0765566778', faculty: 'Faculty of Engineering', programme: 'BSc (Hons) in Architecture', status: 'Approved', appliedDate: '2026-04-01' },
]

const statusColor = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
}

const facultyBadge = {
  'Faculty of Computing': 'bg-blue-50 text-blue-700',
  'Faculty of Business': 'bg-purple-50 text-purple-700',
  'Faculty of Engineering': 'bg-cyan-50 text-cyan-700',
}

export default function StudentApplications() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [students, setStudents] = useState(sampleStudents)

  const filtered = students.filter((s) => {
    const q = search.toLowerCase()
    const matchSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.studentEmail.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || s.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateStatus = (id, newStatus) => {
    setStudents(students.map((s) => (s.id === id ? { ...s, status: newStatus } : s)))
  }

  const pendingCount = students.filter((s) => s.status === 'Pending').length
  const approvedCount = students.filter((s) => s.status === 'Approved').length
  const rejectedCount = students.filter((s) => s.status === 'Rejected').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Student Applications</h1>
        <p className="text-sm text-primary/50 mt-1">Review and manage student sign-up requests</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-light-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-primary">{pendingCount}</p>
            <p className="text-xs text-primary/40">Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-primary">{approvedCount}</p>
            <p className="text-xs text-primary/40">Approved</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </div>
          <div>
            <p className="text-xl font-bold text-primary">{rejectedCount}</p>
            <p className="text-xs text-primary/40">Rejected</p>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-light-border p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search by name, email, or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Pending', 'Approved', 'Rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                filterStatus === s
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-light-input text-primary/60 hover:bg-primary/5 border border-light-border'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-light-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-light-border bg-light-input/50">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Student</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden lg:table-cell">Student ID</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden md:table-cell">Contact</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden xl:table-cell">Faculty</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden xl:table-cell">Programme</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden sm:table-cell">Applied</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-light-input/30 transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-primary">{s.fullName}</p>
                    <p className="text-xs text-primary/40 mt-0.5">{s.studentEmail}</p>
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-sm font-mono text-primary/70">{s.studentId}</span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <p className="text-sm text-primary/60">{s.contactNumber}</p>
                  </td>
                  <td className="px-5 py-4 hidden xl:table-cell">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${facultyBadge[s.faculty] || 'bg-gray-50 text-gray-700'}`}>
                      {s.faculty.replace('Faculty of ', '')}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden xl:table-cell">
                    <p className="text-xs text-primary/60 max-w-[200px] truncate" title={s.programme}>{s.programme}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColor[s.status]}`}>{s.status}</span>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <p className="text-xs text-primary/40">{s.appliedDate}</p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {s.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(s.id, 'Approved')}
                            className="p-2 rounded-lg hover:bg-green-50 text-primary/40 hover:text-green-600 transition-colors"
                            title="Approve"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                          </button>
                          <button
                            onClick={() => updateStatus(s.id, 'Rejected')}
                            className="p-2 rounded-lg hover:bg-red-50 text-primary/40 hover:text-red-500 transition-colors"
                            title="Reject"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                          </button>
                        </>
                      )}
                      <button className="p-2 rounded-lg hover:bg-primary/5 text-primary/40 hover:text-primary transition-colors" title="View Details">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-primary/40">No student applications found</p>
          </div>
        )}
      </div>
    </div>
  )
}
