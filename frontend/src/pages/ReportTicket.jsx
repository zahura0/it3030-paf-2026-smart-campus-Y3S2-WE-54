import { useState } from 'react'

const categories = [
  'AV Equipment',
  'Networking',
  'HVAC',
  'Electrical',
  'Plumbing',
  'Access & Security',
  'Facility Cleanliness',
]

const severityOptions = ['Low', 'Medium', 'High', 'Critical']

export default function ReportTicket() {
  const [form, setForm] = useState({
    title: '',
    location: '',
    category: categories[0],
    severity: severityOptions[1],
    description: '',
    contact: '',
  })
  const [images, setImages] = useState([])
  const [message, setMessage] = useState('')

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, 3)

    const previews = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))

    images.forEach((image) => URL.revokeObjectURL(image.preview))
    setImages(previews)
  }

  const removeImage = (index) => {
    setImages((current) => {
      const next = current.filter((_, i) => i !== index)
      return next
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!form.title || !form.location || !form.description || !form.contact) {
      setMessage('Please complete all required fields before submitting.')
      return
    }

    const ticketPayload = {
      title: form.title,
      location: form.location,
      category: form.category,
      severity: form.severity,
      description: form.description,
      contact: form.contact,
      photos: images.map((image) => image.file.name),
      submittedAt: new Date().toLocaleString(),
    }

    console.log('New student incident ticket:', ticketPayload)
    setMessage('Your ticket has been submitted successfully. A technician will review it soon.')
    setForm({
      title: '',
      location: '',
      category: categories[0],
      severity: severityOptions[1],
      description: '',
      contact: '',
    })
    images.forEach((image) => URL.revokeObjectURL(image.preview))
    setImages([])
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
        <h1 className="text-3xl font-extrabold text-primary">Report a Campus Issue</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Submit a maintenance or incident ticket from the student portal. Attach up to three photos to help technicians identify the problem faster.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Issue Title</label>
            <input
              name="title"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. Projector not working in LT-101"
              className="input-focus w-full rounded-2xl border border-gray-200 bg-light-input px-4 py-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="e.g. Lecture Theater 101, Block A"
              className="input-focus w-full rounded-2xl border border-gray-200 bg-light-input px-4 py-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200"
              required
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="input-focus w-full rounded-2xl border border-gray-200 bg-light-input px-4 py-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200"
            >
              {categories.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Severity</label>
            <select
              name="severity"
              value={form.severity}
              onChange={(e) => updateField('severity', e.target.value)}
              className="input-focus w-full rounded-2xl border border-gray-200 bg-light-input px-4 py-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200"
            >
              {severityOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            rows={6}
            placeholder="Describe the issue in as much detail as you can. Include when it started and how it impacts your class or study session."
            className="input-focus w-full rounded-3xl border border-gray-200 bg-light-input px-4 py-4 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200 resize-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Email / Phone</label>
          <input
            name="contact"
            value={form.contact}
            onChange={(e) => updateField('contact', e.target.value)}
            placeholder="you@campus.edu or 071 123 4567"
            className="input-focus w-full rounded-2xl border border-gray-200 bg-light-input px-4 py-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-cyan-200"
            required
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-semibold text-gray-700">Upload Photos</label>
              <p className="text-xs text-gray-500">Attach up to 3 pictures that show the issue clearly.</p>
            </div>
            <span className="text-xs font-semibold text-cyan-600">{images.length}/3 selected</span>
          </div>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            className="w-full text-sm text-primary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-100 file:text-cyan-700 hover:file:bg-cyan-200"
          />

          {images.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <div key={index} className="relative overflow-hidden rounded-3xl border border-gray-200 bg-gray-50">
                  <img src={image.preview} alt={`Attachment ${index + 1}`} className="h-36 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-sm text-gray-700 shadow"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">Your ticket will be visible to the maintenance team once submitted.</p>
          </div>
          <button type="submit" className="btn-primary inline-flex items-center justify-center rounded-3xl bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-cyan-700 transition-colors">
            Submit Ticket
          </button>
        </div>

        {message && (
          <div className="rounded-3xl border border-cyan-100 bg-cyan-50 px-5 py-4 text-sm text-cyan-900">
            {message}
          </div>
        )}
      </form>
    </div>
  )
}
