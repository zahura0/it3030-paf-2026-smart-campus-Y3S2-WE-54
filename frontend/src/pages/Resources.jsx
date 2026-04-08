import { useState } from 'react'
import { Link } from 'react-router-dom'

const categories = [
  {
    name: 'Lecture Halls & Rooms',
    color: 'bg-blue-50 border-blue-200 text-blue-700',
    items: [
      { id: 'LH-001', name: 'Lecture Theater 301', building: 'Block A', floor: '3rd Floor', capacity: 200, status: 'Available', image: null },
      { id: 'LH-002', name: 'Lecture Theater 102', building: 'Block A', floor: '1st Floor', capacity: 150, status: 'Available', image: null },
      { id: 'LH-003', name: 'Seminar Room 205', building: 'Block B', floor: '2nd Floor', capacity: 40, status: 'Booked', image: null },
      { id: 'LH-004', name: 'Conference Hall', building: 'Block A', floor: 'Ground Floor', capacity: 300, status: 'Available', image: null },
      { id: 'LH-005', name: 'Tutorial Room 104', building: 'Block C', floor: '1st Floor', capacity: 30, status: 'Maintenance', image: null },
      { id: 'LH-006', name: 'Discussion Room 301', building: 'Block B', floor: '3rd Floor', capacity: 20, status: 'Available', image: null },
    ],
  },
  {
    name: 'Computer Labs',
    color: 'bg-purple-50 border-purple-200 text-purple-700',
    items: [
      { id: 'CL-001', name: 'Computer Lab 1', building: 'Block B', floor: '1st Floor', capacity: 40, status: 'Available', image: null },
      { id: 'CL-002', name: 'Computer Lab 2', building: 'Block B', floor: '2nd Floor', capacity: 40, status: 'Booked', image: null },
      { id: 'CL-003', name: 'Software Engineering Lab', building: 'Block A', floor: '2nd Floor', capacity: 35, status: 'Available', image: null },
      { id: 'CL-004', name: 'Networking Lab', building: 'Block B', floor: '3rd Floor', capacity: 30, status: 'Available', image: null },
      { id: 'CL-005', name: 'Cyber Security Lab', building: 'Block A', floor: '3rd Floor', capacity: 25, status: 'Booked', image: null },
    ],
  },
  {
    name: 'AV & Multimedia Equipment',
    color: 'bg-orange-50 border-orange-200 text-orange-700',
    items: [
      { id: 'AV-001', name: 'Epson Projector (4K)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'AV-002', name: 'Epson Projector (HD)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'AV-003', name: 'Portable Speaker System', building: 'Equipment Store', floor: '-', capacity: null, status: 'Booked', image: null },
      { id: 'AV-004', name: 'Wireless Microphone Set', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'AV-005', name: 'DSLR Camera — Canon EOS', building: 'Media Room', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'AV-006', name: 'Video Camera — Sony', building: 'Media Room', floor: '-', capacity: null, status: 'Booked', image: null },
      { id: 'AV-007', name: 'Tripod Stand', building: 'Media Room', floor: '-', capacity: null, status: 'Available', image: null },
    ],
  },
  {
    name: 'Lab Equipment',
    color: 'bg-cyan-50 border-cyan-200 text-cyan-700',
    items: [
      { id: 'LE-001', name: 'Oscilloscope — Tektronix', building: 'Engineering Lab', floor: '1st Floor', capacity: null, status: 'Available', image: null },
      { id: 'LE-002', name: 'Digital Multimeter Kit', building: 'Engineering Lab', floor: '1st Floor', capacity: null, status: 'Available', image: null },
      { id: 'LE-003', name: 'Arduino Starter Kit', building: 'IoT Lab', floor: '2nd Floor', capacity: null, status: 'Available', image: null },
      { id: 'LE-004', name: 'Raspberry Pi 5 Kit', building: 'IoT Lab', floor: '2nd Floor', capacity: null, status: 'Booked', image: null },
      { id: 'LE-005', name: '3D Printer — Creality', building: 'Maker Space', floor: 'Ground Floor', capacity: null, status: 'Maintenance', image: null },
    ],
  },
  {
    name: 'Furniture & Supplies',
    color: 'bg-amber-50 border-amber-200 text-amber-700',
    items: [
      { id: 'FS-001', name: 'Portable Whiteboard', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'FS-002', name: 'Foldable Tables (set of 5)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'FS-003', name: 'Stackable Chairs (set of 20)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available', image: null },
      { id: 'FS-004', name: 'Display Stand / Easel', building: 'Equipment Store', floor: '-', capacity: null, status: 'Booked', image: null },
    ],
  },
  {
    name: 'Sports & Recreation',
    color: 'bg-green-50 border-green-200 text-green-700',
    items: [
      { id: 'SR-001', name: 'Indoor Badminton Court', building: 'Sports Complex', floor: 'Ground Floor', capacity: 4, status: 'Available', image: null },
      { id: 'SR-002', name: 'Table Tennis Room', building: 'Sports Complex', floor: 'Ground Floor', capacity: 8, status: 'Available', image: null },
      { id: 'SR-003', name: 'Basketball Court', building: 'Outdoor', floor: '-', capacity: 20, status: 'Booked', image: null },
      { id: 'SR-004', name: 'Football Ground', building: 'Outdoor', floor: '-', capacity: 30, status: 'Available', image: null },
    ],
  },
]

const statusStyle = {
  Available: 'bg-green-50 text-green-700 border-green-200',
  Booked: 'bg-red-50 text-red-700 border-red-200',
  Maintenance: 'bg-gray-100 text-gray-500 border-gray-200',
}

export default function Resources() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  const filteredCategories = categories
    .filter((c) => selectedCategory === 'All' || c.name === selectedCategory)
    .map((c) => ({
      ...c,
      items: c.items.filter((item) => {
        const q = search.toLowerCase()
        const matchSearch = item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.building.toLowerCase().includes(q)
        const matchStatus = filterStatus === 'All' || item.status === filterStatus
        return matchSearch && matchStatus
      }),
    }))
    .filter((c) => c.items.length > 0)

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            Campus <span className="text-accent-orange">Resources</span>
          </h1>
          <p className="mt-2 text-primary/40 max-w-lg">Browse all available resources by category. Find and reserve what you need for your academic activities.</p>
        </div>

        {/* Search & Filters */}
        <div className="card-glass rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
            <input
              type="text"
              placeholder="Search by name, ID, or building..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-light-border bg-light-input text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
          <div className="flex gap-1 bg-light-input border border-light-border rounded-xl p-1">
            {['All', 'Available', 'Booked'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterStatus === s ? 'bg-primary text-white shadow-sm' : 'text-primary/50 hover:text-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Categorized Resource Listing */}
        {filteredCategories.length === 0 ? (
          <div className="card-glass rounded-2xl py-16 text-center">
            <p className="text-primary/40 text-sm">No resources found matching your search</p>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredCategories.map((cat) => (
              <div key={cat.name}>
                {/* Category Header */}
                <div className="flex items-center gap-3 mb-4">
                  <span className={`text-2xl w-10 h-10 rounded-xl flex items-center justify-center border ${cat.color}`} />
                  <div>
                    <h2 className="text-lg font-bold text-primary">{cat.name}</h2>
                    <p className="text-xs text-primary/40">
                      {cat.items.filter((i) => i.status === 'Available').length} of {cat.items.length} available
                    </p>
                  </div>
                </div>

                {/* Items Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cat.items.map((item) => (
                    <div
                      key={item.id}
                      className="card-glass rounded-2xl overflow-hidden group hover:border-accent-orange/25 transition-all duration-300"
                    >
                      {/* Image placeholder */}
                      <div className="h-32 bg-linear-to-br from-primary/5 to-accent-orange/5 flex items-center justify-center border-b border-primary/5">
                        <span className="text-4xl opacity-30" />
                      </div>

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="text-xs font-mono text-primary/30">{item.id}</p>
                            <h3 className="text-sm font-bold text-primary group-hover:text-accent-orange transition-colors">{item.name}</h3>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${statusStyle[item.status]}`}>
                            {item.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-primary/40 mt-2">
                          <span className="flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5M3.75 3v18m16.5-18v18M5.25 3h13.5M6 6.75h1.5M6 10.5h1.5M6 14.25h1.5M13.5 6.75h1.5M13.5 10.5h1.5M13.5 14.25h1.5" /></svg>
                            {item.building}
                          </span>
                          {item.floor !== '-' && (
                            <span>{item.floor}</span>
                          )}
                          {item.capacity && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>
                              {item.capacity} seats
                            </span>
                          )}
                        </div>

                        {item.status === 'Available' ? (
                          <Link
                            to="/login"
                            className="mt-3 w-full block text-center py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-colors"
                          >
                            Reserve Now
                          </Link>
                        ) : item.status === 'Booked' ? (
                          <button disabled className="mt-3 w-full py-2 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                            Currently Booked
                          </button>
                        ) : (
                          <button disabled className="mt-3 w-full py-2 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                            Under Maintenance
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
