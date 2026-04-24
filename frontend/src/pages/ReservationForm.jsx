import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { apiUrl } from '../utils/api'
import { getStoredUser } from '../utils/authSession'

export default function ReservationForm() {
  const location = useLocation()
  const resource = location.state?.resource || ''
  const category = location.state?.category || ''

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    resource: resource,
    date: '',
    startTime: '08:00',
    endTime: '10:00',
    purpose: '',
    expectedAttendees: 1,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const user = getStoredUser()
    if (!user) {
      return
    }

    setFormData((prev) => ({
      ...prev,
      fullName: user.fullName || prev.fullName,
      email: user.email || prev.email,
    }))
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage('')
    setError('')

    if (!formData.date || !formData.startTime || !formData.endTime || !formData.purpose || !formData.expectedAttendees) {
      setError('Please complete all booking details.')
      setIsSubmitting(false)
      return
    }

    if (formData.startTime >= formData.endTime) {
      setError('End time must be after start time.')
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch(apiUrl('/api/reservations'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          resource: formData.resource,
          date: formData.date,
          timeSlot: `${formData.startTime} - ${formData.endTime}`,
          startTime: formData.startTime,
          endTime: formData.endTime,
          purpose: formData.purpose,
          expectedAttendees: Number(formData.expectedAttendees),
        }),
      })

      if (response.ok) {
        setMessage('Reservation created successfully!')
        setFormData((prev) => ({
          ...prev,
          resource: resource,
          date: '',
          startTime: '08:00',
          endTime: '10:00',
          purpose: '',
          expectedAttendees: 1,
        }))
      } else {
        const errorText = await response.text()
        setMessage(errorText || 'Failed to create reservation.')
      }
    } catch {
      setMessage('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/resources" className="inline-flex items-center gap-1.5 text-sm text-primary/40 hover:text-primary transition-colors mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
            Back to Resources
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            Reserve <span className="text-accent-orange">Resource</span>
          </h1>
          <p className="mt-2 text-primary/40 max-w-lg">Fill in the details to reserve your selected resource.</p>
          {category && (
            <p className="mt-3 inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-primary/5 text-primary/70 border border-primary/10">
              Category: {category}
            </p>
          )}
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-primary/5 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-primary mb-2">
                Full Name *
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-primary mb-2">
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
                placeholder="Enter your email address"
              />
            </div>

            <div>
              <label htmlFor="resource" className="block text-sm font-medium text-primary mb-2">
                Resource
              </label>
              <input
                type="text"
                id="resource"
                name="resource"
                value={formData.resource}
                readOnly
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-gray-50 text-primary/60 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-medium text-primary mb-2">
                Date *
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary focus:outline-none focus:border-primary/30 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-primary mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary focus:outline-none focus:border-primary/30 transition-colors"
                />
              </div>
              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-primary mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary focus:outline-none focus:border-primary/30 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="purpose" className="block text-sm font-medium text-primary mb-2">
                Purpose *
              </label>
              <textarea
                id="purpose"
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                rows={4}
                required
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
                placeholder="Describe why you need this resource"
              />
            </div>

            <div>
              <label htmlFor="expectedAttendees" className="block text-sm font-medium text-primary mb-2">
                Expected Attendees *
              </label>
              <input
                type="number"
                id="expectedAttendees"
                name="expectedAttendees"
                value={formData.expectedAttendees}
                onChange={handleChange}
                min={1}
                required
                className="w-full px-4 py-3 rounded-xl border border-primary/10 bg-light-input text-primary focus:outline-none focus:border-primary/30 transition-colors"
                placeholder="Number of expected attendees"
              />
            </div>

            {error && (
              <div className="p-4 rounded-xl text-sm font-medium bg-red-50 text-red-700 border border-red-200">
                {error}
              </div>
            )}

            {message && (
              <div className={`p-4 rounded-xl text-sm font-medium ${
                message.includes('successfully')
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-6 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Reserve Resource'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}