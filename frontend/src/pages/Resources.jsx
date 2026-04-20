import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

import booksImg from '../assets/categories/books.png'
import cameraImg from '../assets/categories/camera.webp'
import chairImg from '../assets/categories/chair.webp'
import computerImg from '../assets/categories/computer.png'
import labImg from '../assets/categories/lab.webp'
import sportsImg from '../assets/categories/sports.webp'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch } from '../utils/api.js'

const CATEGORY_CONFIG = {
  'Lecture Halls & Rooms': { image: booksImg, accent: 'from-blue-500 to-indigo-600', badge: 'bg-blue-100 text-blue-700' },
  'Computer Labs': { image: computerImg, accent: 'from-violet-500 to-indigo-600', badge: 'bg-violet-100 text-violet-700' },
  'AV & Multimedia Equipment': { image: cameraImg, accent: 'from-orange-500 to-red-500', badge: 'bg-orange-100 text-orange-700' },
  'Lab Equipment': { image: labImg, accent: 'from-cyan-500 to-teal-600', badge: 'bg-cyan-100 text-cyan-700' },
  'Furniture & Supplies': { image: chairImg, accent: 'from-amber-500 to-yellow-600', badge: 'bg-amber-100 text-amber-700' },
  'Sports & Recreation': { image: sportsImg, accent: 'from-emerald-500 to-green-600', badge: 'bg-emerald-100 text-emerald-700' },
}

const STATUS_STYLE = {
  AVAILABLE: 'bg-green-50 text-green-700 border-green-200',
  BOOKED: 'bg-red-50 text-red-700 border-red-200',
  MAINTENANCE: 'bg-gray-100 text-gray-500 border-gray-200',
}

const initialBookingForm = {
  date: '',
  startTime: '',
  endTime: '',
  purpose: '',
  participants: 1,
}

function statusLabel(status) {
  const normalized = (status || '').toUpperCase()
  if (!normalized) return 'Unknown'
  return normalized.charAt(0) + normalized.slice(1).toLowerCase()
}

export default function Resources() {
  const { token } = useAuth()

  const [resources, setResources] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [loading, setLoading] = useState(true)

  const [bookingTarget, setBookingTarget] = useState(null)
  const [bookingForm, setBookingForm] = useState(initialBookingForm)
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false)

  const fetchResources = async () => {
    try {
      setLoading(true)
      const res = await apiFetch('/api/resources')
      if (!res.ok) {
        throw new Error(await res.text())
      }
      const data = await res.json()
      setResources(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error(`Failed to load resources: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResources()
  }, [])

  const groupedCategories = useMemo(() => {
    const map = new Map()
    resources.forEach((resource) => {
      const key = resource.category || 'Other'
      if (!map.has(key)) {
        map.set(key, [])
      }
      map.get(key).push(resource)
    })

    return [...map.entries()].map(([name, items]) => ({
      name,
      items,
      ...(CATEGORY_CONFIG[name] || {
        image: booksImg,
        accent: 'from-slate-500 to-gray-600',
        badge: 'bg-slate-100 text-slate-700',
      }),
    }))
  }, [resources])

  const activeCat = groupedCategories.find((c) => c.name === activeCategory)

  const filteredItems = activeCat
    ? activeCat.items.filter((item) => {
        const q = search.toLowerCase()
        const matchSearch =
          item.name.toLowerCase().includes(q) ||
          (item.resourceCode || '').toLowerCase().includes(q) ||
          item.building.toLowerCase().includes(q)
        const matchStatus = filterStatus === 'All' || statusLabel(item.status) === filterStatus
        return matchSearch && matchStatus
      })
    : []

  const openBookingModal = (item) => {
    setBookingTarget(item)
    setBookingForm(initialBookingForm)
  }

  const closeBookingModal = () => {
    if (isSubmittingBooking) return
    setBookingTarget(null)
    setBookingForm(initialBookingForm)
  }

  const submitBooking = async () => {
    if (!bookingTarget) return

    if (!bookingForm.date || !bookingForm.startTime || !bookingForm.endTime || !bookingForm.purpose.trim()) {
      toast.error('Please fill date, time range and purpose')
      return
    }

    const payload = {
      resourceId: bookingTarget.id,
      date: bookingForm.date,
      startTime: bookingForm.startTime,
      endTime: bookingForm.endTime,
      purpose: bookingForm.purpose.trim(),
      participants: Number(bookingForm.participants) || 1,
    }

    try {
      setIsSubmittingBooking(true)
      const res = await apiFetch(
        '/api/bookings',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        token
      )

      if (!res.ok) {
        throw new Error(await res.text())
      }

      const created = await res.json()
      toast.success(`Booking request created (${created.bookingCode})`)
      setBookingTarget(null)
      setBookingForm(initialBookingForm)
    } catch (err) {
      toast.error(`Failed to create booking: ${err.message}`)
    } finally {
      setIsSubmittingBooking(false)
    }
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          {!activeCategory ? (
            <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
              Back to Home
            </Link>
          ) : (
            <button
              onClick={() => {
                setActiveCategory(null)
                setSearch('')
                setFilterStatus('All')
              }}
              className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
              All Categories
            </button>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            {activeCategory ? activeCategory : <>Campus <span className="text-accent-orange">Resources</span></>}
          </h1>
          <p className="mt-2 text-primary/40 max-w-lg">
            {activeCategory
              ? `${filteredItems.length} resource${filteredItems.length !== 1 ? 's' : ''} in this category`
              : 'Select a category to explore available campus resources'}
          </p>
        </div>

        {loading && <div className="text-sm text-primary/60">Loading resources...</div>}

        {!loading && !activeCategory && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedCategories.map((cat) => {
              const available = cat.items.filter((i) => (i.status || '').toUpperCase() === 'AVAILABLE').length
              return (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className="group relative rounded-2xl overflow-hidden border border-primary/5 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left"
                >
                  <div className="relative h-48 overflow-hidden">
                    <div className={`absolute inset-0 bg-linear-to-br ${cat.accent} opacity-10 group-hover:opacity-20 transition-opacity`} />
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-3 right-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cat.badge}`}>{cat.items.length} items</span>
                    </div>
                  </div>
                  <div className="p-5 border-t border-primary/5">
                    <h3 className="text-base font-bold text-primary group-hover:text-accent-orange transition-colors">{cat.name}</h3>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-xs text-primary/50">{available} available</span>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {activeCategory && activeCat && (
          <>
            <div className="card-glass rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                <input
                  type="text"
                  placeholder="Search by name, code, or building..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
                />
              </div>
              <div className="flex gap-1 bg-light-input border border-light-border rounded-xl p-1">
                {['All', 'Available', 'Booked', 'Maintenance'].map((s) => (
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

            {filteredItems.length === 0 ? (
              <div className="card-glass rounded-2xl py-16 text-center">
                <p className="text-primary/40 text-sm">No resources found matching your filter</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredItems.map((item) => {
                  const normalizedStatus = (item.status || '').toUpperCase()
                  return (
                    <div key={item.id} className="group rounded-2xl overflow-hidden border border-primary/5 bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                      <div className="relative h-40 overflow-hidden">
                        <div className={`absolute inset-0 bg-linear-to-br ${activeCat.accent} opacity-5`} />
                        <img src={activeCat.image} alt={item.name} className="w-full h-full object-contain p-5 group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 right-3">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_STYLE[normalizedStatus] || STATUS_STYLE.MAINTENANCE}`}>
                            {statusLabel(normalizedStatus)}
                          </span>
                        </div>
                        <div className="absolute top-3 left-3">
                          <span className="text-[10px] font-mono bg-white/90 backdrop-blur-sm text-primary/50 px-2 py-0.5 rounded-full border border-primary/10">
                            {item.resourceCode}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 border-t border-primary/5">
                        <h3 className="text-sm font-bold text-primary group-hover:text-accent-orange transition-colors mb-2">{item.name}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-primary/40 mb-3">
                          <span>{item.building}</span>
                          {item.floor !== '-' && <span>{item.floor}</span>}
                          {item.capacity && <span>{item.capacity} seats</span>}
                        </div>

                        {!token ? (
                          <Link to="/login" className="w-full block text-center py-2.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-colors">
                            Login to Reserve
                          </Link>
                        ) : normalizedStatus === 'AVAILABLE' ? (
                          <button
                            onClick={() => openBookingModal(item)}
                            className="w-full block text-center py-2.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-colors"
                          >
                            Reserve Now
                          </button>
                        ) : normalizedStatus === 'BOOKED' ? (
                          <button disabled className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                            Booked
                          </button>
                        ) : (
                          <button disabled className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                            Under Maintenance
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      {bookingTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeBookingModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4 border-b border-light-border">
              <h2 className="text-lg font-bold text-primary">Reserve Resource</h2>
              <p className="text-sm text-primary/50 mt-1">{bookingTarget.name} ({bookingTarget.resourceCode})</p>
            </div>
            <div className="px-6 py-4 space-y-3">
              <input type="date" value={bookingForm.date} onChange={(e) => setBookingForm((p) => ({ ...p, date: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="time" value={bookingForm.startTime} onChange={(e) => setBookingForm((p) => ({ ...p, startTime: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm" />
                <input type="time" value={bookingForm.endTime} onChange={(e) => setBookingForm((p) => ({ ...p, endTime: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm" />
              </div>
              <input
                type="number"
                min={1}
                max={bookingTarget.capacity || 1000}
                value={bookingForm.participants}
                onChange={(e) => setBookingForm((p) => ({ ...p, participants: e.target.value }))}
                placeholder="Participants"
                className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm"
              />
              <textarea
                rows={3}
                value={bookingForm.purpose}
                onChange={(e) => setBookingForm((p) => ({ ...p, purpose: e.target.value }))}
                placeholder="Purpose of reservation"
                className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm resize-none"
              />
            </div>
            <div className="px-6 pb-6 flex gap-2">
              <button onClick={closeBookingModal} disabled={isSubmittingBooking} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-light-border text-primary/70">
                Cancel
              </button>
              <button onClick={submitBooking} disabled={isSubmittingBooking} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-60">
                {isSubmittingBooking ? 'Submitting...' : 'Submit Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
