import { useState } from 'react'

const sampleResources = [
  { id: 1, name: 'Lecture Hall A', type: 'Room', capacity: 120, status: 'Available', faculty: 'Faculty of Computing' },
  { id: 2, name: 'Computer Lab 01', type: 'Lab', capacity: 40, status: 'In Use', faculty: 'Faculty of Computing' },
  { id: 3, name: 'Projector #12', type: 'Equipment', capacity: null, status: 'Available', faculty: 'Shared' },
  { id: 4, name: 'Conference Room B', type: 'Room', capacity: 30, status: 'Maintenance', faculty: 'Faculty of Business' },
  { id: 5, name: 'Engineering Workshop', type: 'Lab', capacity: 50, status: 'Available', faculty: 'Faculty of Engineering' },
  { id: 6, name: 'Seminar Hall 02', type: 'Room', capacity: 80, status: 'In Use', faculty: 'Faculty of Business' },
]

const statusColor = {
  Available: 'bg-green-50 text-green-700 border-green-200',
  'In Use': 'bg-blue-50 text-blue-700 border-blue-200',
  Maintenance: 'bg-red-50 text-red-700 border-red-200',
}

const typeColor = {
  Room: 'bg-purple-50 text-purple-700',
  Lab: 'bg-amber-50 text-amber-700',
  Equipment: 'bg-cyan-50 text-cyan-700',
}

export default function ManageResources() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('All')

  const filtered = sampleResources.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'All' || r.type === filterType
    return matchSearch && matchType
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Manage Resources</h1>
          <p className="text-sm text-primary/50 mt-1">Add, edit, and manage campus resources</p>
        </div>
        <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Add Resource
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-light-border p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder="Search resources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Room', 'Lab', 'Equipment'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                filterType === t
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-light-input text-primary/60 hover:bg-primary/5 border border-light-border'
              }`}
            >
              {t}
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
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Resource</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Type</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden md:table-cell">Faculty</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden sm:table-cell">Capacity</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-light-input/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-primary">{r.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${typeColor[r.type]}`}>{r.type}</span>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <p className="text-sm text-primary/60">{r.faculty}</p>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <p className="text-sm text-primary/60">{r.capacity ?? '—'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColor[r.status]}`}>{r.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-2 rounded-lg hover:bg-primary/5 text-primary/40 hover:text-primary transition-colors" title="Edit">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
                      </button>
                      <button className="p-2 rounded-lg hover:bg-red-50 text-primary/40 hover:text-red-500 transition-colors" title="Delete">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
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
            <p className="text-sm text-primary/40">No resources found</p>
          </div>
        )}
      </div>
    </div>
  )
}
