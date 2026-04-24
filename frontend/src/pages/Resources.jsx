import { useState } from 'react'
import { Link } from 'react-router-dom'

import booksImg from '../assets/categories/books.png'
import cameraImg from '../assets/categories/camera.webp'
import chairImg from '../assets/categories/chair.webp'
import computerImg from '../assets/categories/computer.png'
import labImg from '../assets/categories/lab.webp'
import sportsImg from '../assets/categories/sports.webp'

// Mock data for categories and resources 
const categories = [
  {
    name: 'Lecture Halls & Rooms',
    image: booksImg,
    accent: 'from-blue-500 to-indigo-600',
    badge: 'bg-blue-100 text-blue-700',
    items: [
      { id: 'LH-001', name: 'Lecture Theater 301', building: 'Block A', floor: '3rd Floor', capacity: 200, status: 'Available' },
      { id: 'LH-002', name: 'Lecture Theater 102', building: 'Block A', floor: '1st Floor', capacity: 150, status: 'Available' },
      { id: 'LH-003', name: 'Seminar Room 205', building: 'Block B', floor: '2nd Floor', capacity: 40, status: 'Booked' },
      { id: 'LH-004', name: 'Conference Hall', building: 'Block A', floor: 'Ground Floor', capacity: 300, status: 'Available' },
      { id: 'LH-005', name: 'Tutorial Room 104', building: 'Block C', floor: '1st Floor', capacity: 30, status: 'Maintenance' },
      { id: 'LH-006', name: 'Discussion Room 301', building: 'Block B', floor: '3rd Floor', capacity: 20, status: 'Available' },
    ],
  },
  {
    name: 'Computer Labs',
    image: computerImg,
    accent: 'from-purple-500 to-violet-600',
    badge: 'bg-purple-100 text-purple-700',
    items: [
      { id: 'CL-001', name: 'Computer Lab 1', building: 'Block B', floor: '1st Floor', capacity: 40, status: 'Available' },
      { id: 'CL-002', name: 'Computer Lab 2', building: 'Block B', floor: '2nd Floor', capacity: 40, status: 'Booked' },
      { id: 'CL-003', name: 'Software Engineering Lab', building: 'Block A', floor: '2nd Floor', capacity: 35, status: 'Available' },
      { id: 'CL-004', name: 'Networking Lab', building: 'Block B', floor: '3rd Floor', capacity: 30, status: 'Available' },
      { id: 'CL-005', name: 'Cyber Security Lab', building: 'Block A', floor: '3rd Floor', capacity: 25, status: 'Booked' },
    ],
  },
  {
    name: 'AV & Multimedia Equipment',
    image: cameraImg,
    accent: 'from-orange-500 to-red-500',
    badge: 'bg-orange-100 text-orange-700',
    items: [
      { id: 'AV-001', name: 'Epson Projector (4K)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'AV-002', name: 'Epson Projector (HD)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'AV-003', name: 'Portable Speaker System', building: 'Equipment Store', floor: '-', capacity: null, status: 'Booked' },
      { id: 'AV-004', name: 'Wireless Microphone Set', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'AV-005', name: 'DSLR Camera — Canon EOS', building: 'Media Room', floor: '-', capacity: null, status: 'Available' },
      { id: 'AV-006', name: 'Video Camera — Sony', building: 'Media Room', floor: '-', capacity: null, status: 'Booked' },
      { id: 'AV-007', name: 'Tripod Stand', building: 'Media Room', floor: '-', capacity: null, status: 'Available' },
    ],
  },
  { 
    name: 'Lab Equipment',
    image: labImg,
    accent: 'from-cyan-500 to-teal-600',
    badge: 'bg-cyan-100 text-cyan-700',
    items: [
      { id: 'LE-001', name: 'Oscilloscope — Tektronix', building: 'Engineering Lab', floor: '1st Floor', capacity: null, status: 'Available' },
      { id: 'LE-002', name: 'Digital Multimeter Kit', building: 'Engineering Lab', floor: '1st Floor', capacity: null, status: 'Available' },
      { id: 'LE-003', name: 'Arduino Starter Kit', building: 'IoT Lab', floor: '2nd Floor', capacity: null, status: 'Available' },
      { id: 'LE-004', name: 'Raspberry Pi 5 Kit', building: 'IoT Lab', floor: '2nd Floor', capacity: null, status: 'Booked' },
      { id: 'LE-005', name: '3D Printer — Creality', building: 'Maker Space', floor: 'Ground Floor', capacity: null, status: 'Maintenance' },
    ],
  },
  {
    name: 'Furniture & Supplies',
    image: chairImg,
    accent: 'from-amber-500 to-yellow-600',
    badge: 'bg-amber-100 text-amber-700',
    items: [
      { id: 'FS-001', name: 'Portable Whiteboard', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'FS-002', name: 'Foldable Tables (set of 5)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'FS-003', name: 'Stackable Chairs (set of 20)', building: 'Equipment Store', floor: '-', capacity: null, status: 'Available' },
      { id: 'FS-004', name: 'Display Stand / Easel', building: 'Equipment Store', floor: '-', capacity: null, status: 'Booked' },
    ],
  },
  {
    name: 'Sports & Recreation',
    image: sportsImg,
    accent: 'from-purple-500 to-violet-600',
    badge: 'bg-purple-100 text-purple-700',
    items: [
      { id: 'SR-001', name: 'Indoor Badminton Court', building: 'Sports Complex', floor: 'Ground Floor', capacity: 4, status: 'Available' },
      { id: 'SR-002', name: 'Table Tennis Room', building: 'Sports Complex', floor: 'Ground Floor', capacity: 8, status: 'Available' },
      { id: 'SR-003', name: 'Basketball Court', building: 'Outdoor', floor: '-', capacity: 20, status: 'Booked' },
      { id: 'SR-004', name: 'Football Ground', building: 'Outdoor', floor: '-', capacity: 30, status: 'Available' },
    ],
  },
]
// Status badge styles
const statusStyle = {
  Available: 'bg-green-50 text-green-700 border-green-200',
  Booked: 'bg-red-50 text-red-700 border-red-200',
  Maintenance: 'bg-gray-100 text-gray-500 border-gray-200',
}
// Main component
export default function Resources() {
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')

  const activeCat = categories.find((c) => c.name === activeCategory)
// Filter items based on search and status
  const filteredItems = activeCat
    ? activeCat.items.filter((item) => {
        const q = search.toLowerCase()
        const matchSearch = item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.building.toLowerCase().includes(q)
        const matchStatus = filterStatus === 'All' || item.status === filterStatus
        return matchSearch && matchStatus
      })
    : []

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          {!activeCategory ? (
            <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
              Back to Home
            </Link>
          ) : (
            <button
              onClick={() => { setActiveCategory(null); setSearch(''); setFilterStatus('All') }}
              className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
              All Categories
            </button>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            {activeCategory ? (
              <>
                {activeCategory.split(' ')[0]} <span className="text-accent-orange">{activeCategory.split(' ').slice(1).join(' ')}</span>
              </>
            ) : (
              <>Campus <span className="text-accent-orange">Resources</span></>
            )}
          </h1>
          <p className="mt-2 text-primary/40 max-w-lg">
            {activeCategory
              ? `${filteredItems.length} resource${filteredItems.length !== 1 ? 's' : ''} in this category`
              : 'Select a category to explore available campus resources'}
          </p>
        </div>

        {/* ========== CATEGORY CARDS VIEW ========== */}
        {!activeCategory && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const available = cat.items.filter((i) => i.status === 'Available').length
              return (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className="group relative rounded-2xl overflow-hidden border border-primary/5 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left"
                >
                  {/* Card Image */}
                  <div className="relative h-48 overflow-hidden">
                    <div className={`absolute inset-0 bg-linear-to-br ${cat.accent} opacity-10 group-hover:opacity-20 transition-opacity`} />
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cat.badge}`}>
                        {cat.items.length} items
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 border-t border-primary/5">
                    <h3 className="text-base font-bold text-primary group-hover:text-accent-orange transition-colors">
                      {cat.name}
                    </h3>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-xs text-primary/50">{available} available</span>
                      </div>
                      <span className="text-xs font-semibold text-accent-orange flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        Browse
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* ========== RESOURCE LIST VIEW ========== */}
        {activeCategory && activeCat && (
          <>
            {/* Search & Filter Bar */}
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

            {/* Resource Cards */}
            {filteredItems.length === 0 ? (
              <div className="card-glass rounded-2xl py-16 text-center">
                <p className="text-primary/40 text-sm">No resources found matching your search</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group rounded-2xl overflow-hidden border border-primary/5 bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                  >
                    {/* Item Image */}
                    <div className="relative h-40 overflow-hidden">
                      <div className={`absolute inset-0 bg-linear-to-br ${activeCat.accent} opacity-5`} />
                      <img
                        src={activeCat.image}
                        alt={item.name}
                        className="w-full h-full object-contain p-5 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusStyle[item.status]}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-mono bg-white/90 backdrop-blur-sm text-primary/50 px-2 py-0.5 rounded-full border border-primary/10">
                          {item.id}
                        </span>
                      </div>
                    </div>

                    {/* Item Body */}
                    <div className="p-4 border-t border-primary/5">
                      <h3 className="text-sm font-bold text-primary group-hover:text-accent-orange transition-colors mb-2">
                        {item.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-primary/40 mb-3">
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5M3.75 3v18m16.5-18v18M5.25 3h13.5M6 6.75h1.5M6 10.5h1.5M6 14.25h1.5M13.5 6.75h1.5M13.5 10.5h1.5M13.5 14.25h1.5" /></svg>
                          {item.building}
                        </span>
                        {item.floor !== '-' && <span>{item.floor}</span>}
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
                          className="w-full block text-center py-2.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-colors"
                        >
                          Reserve Now
                        </Link>
                      ) : item.status === 'Booked' ? (
                        <div className="flex gap-2">
                          <button disabled className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                            Booked
                          </button>
                          <Link
                            to="/login"
                            className="flex-1 block text-center py-2.5 rounded-xl text-xs font-semibold bg-accent-orange text-white hover:bg-accent-orange/90 transition-colors"
                          >
                            Get in Line
                          </Link>
                        </div>
                      ) : (
                        <button disabled className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                          Under Maintenance
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
