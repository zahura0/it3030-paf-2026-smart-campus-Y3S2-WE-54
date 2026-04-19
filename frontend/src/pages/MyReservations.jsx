import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../utils/api'
import { getStoredUser } from '../utils/authSession'

function getCategory(resource = '') {
  const value = resource.toLowerCase()

  if (value.includes('lecture') || value.includes('auditorium') || value.includes('hall')) {
    return 'Lecture Halls'
  }

  if (value.includes('lab')) {
    return 'Labs'
  }

  if (value.includes('meeting') || value.includes('conference') || value.includes('seminar') || value.includes('discussion')) {
    return 'Meeting Rooms'
  }

  return 'Equipment'
}

function reservationStatus(date, timeSlot) {
  const [startTime] = timeSlot.split(' - ')
  const endDateTime = new Date(`${date}T${startTime}:00`)
  const now = new Date()

  if (endDateTime < now) {
    return 'Completed'
  }

  return 'Upcoming'
}

const statusClasses = {
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-gray-100 text-gray-500 border-gray-200',
}

export default function MyReservations() {
  const user = getStoredUser()
  const [reservations, setReservations] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const loadReservations = async () => {
    if (!user?.email) {
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(apiUrl(`/api/reservations/email/${encodeURIComponent(user.email)}`))
      if (!response.ok) {
        throw new Error('Failed to load your reservations.')
      }
      const data = await response.json()
      setReservations(data)
    } catch {
      setError('Unable to load reservations right now. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadReservations()
  }, [user?.email])

  const stats = useMemo(() => {
    const upcoming = reservations.filter((r) => reservationStatus(r.date, r.timeSlot) === 'Upcoming').length
    const completed = reservations.length - upcoming

    return {
      total: reservations.length,
      upcoming,
      completed,
    }
  }, [reservations])

  const handleCancel = async (bookingId) => {
    if (!user?.email) {
      return
    }

    try {
      const response = await fetch(apiUrl(`/api/reservations/${bookingId}?email=${encodeURIComponent(user.email)}`), {
        method: 'DELETE',
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to cancel reservation.')
      }

      await loadReservations()
    } catch (cancelError) {
      setError(cancelError.message)
    }
  }

  if (!user?.email) {
    return (
      <div className="py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-primary/5 p-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">My Reservations</h1>
            <p className="mt-3 text-primary/45">Please log in to view your bookings.</p>
            <Link to="/login" className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/home" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            My <span className="text-accent-orange">Reservations</span>
          </h1>
          <p className="mt-2 text-primary/40">Bookings for {user.fullName || user.email}</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Total</p>
            <p className="text-3xl font-extrabold text-primary mt-2">{stats.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Upcoming</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.upcoming}</p>
          </div>
          <div className="bg-white rounded-2xl border border-primary/5 p-5">
            <p className="text-xs uppercase tracking-wide text-primary/35 font-semibold">Completed</p>
            <p className="text-3xl font-extrabold text-gray-500 mt-2">{stats.completed}</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center text-primary/50">Loading reservations...</div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-primary/5 p-10 text-center">
            <p className="text-primary/45">No bookings yet for lecture halls, labs, meeting rooms, or equipment.</p>
            <Link to="/resources" className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Book a Resource
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {reservations.map((reservation) => {
              const category = getCategory(reservation.resource)
              const status = reservationStatus(reservation.date, reservation.timeSlot)

              return (
                <div key={reservation.bookingId} className="bg-white rounded-2xl border border-primary/5 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary/35">{category}</p>
                      <h3 className="mt-1 text-lg font-bold text-primary leading-snug">{reservation.resource}</h3>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full border ${statusClasses[status]}`}>
                      {status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm text-primary/55">
                    <p><span className="font-semibold text-primary/70">Date:</span> {reservation.date}</p>
                    <p><span className="font-semibold text-primary/70">Time:</span> {reservation.timeSlot}</p>
                    <p><span className="font-semibold text-primary/70">Booked by:</span> {reservation.fullName}</p>
                  </div>

                  <div className="mt-5">
                    {status === 'Upcoming' ? (
                      <button
                        onClick={() => handleCancel(reservation.bookingId)}
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        Cancel Booking
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-500 border border-gray-200 cursor-not-allowed"
                      >
                        Completed
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
