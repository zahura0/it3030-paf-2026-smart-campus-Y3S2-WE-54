import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { apiFetch } from '../../utils/api.js'

const CATEGORY_OPTIONS = [
  'Lecture Halls & Rooms',
  'Computer Labs',
  'AV & Multimedia Equipment',
  'Lab Equipment',
  'Furniture & Supplies',
  'Sports & Recreation',
]

const STATUS_OPTIONS = ['AVAILABLE', 'BOOKED', 'MAINTENANCE']

const statusColor = {
  AVAILABLE: 'bg-green-50 text-green-700 border-green-200',
  BOOKED: 'bg-red-50 text-red-700 border-red-200',
  MAINTENANCE: 'bg-gray-100 text-gray-500 border-gray-200',
}

const initialForm = {
  name: '',
  category: CATEGORY_OPTIONS[0],
  building: '',
  floor: '',
  capacity: '',
  status: 'AVAILABLE',
}

function statusLabel(status) {
  const normalized = (status || '').toUpperCase()
  return normalized.charAt(0) + normalized.slice(1).toLowerCase()
}

export default function ManageResources() {
  const { token } = useAuth()

  const [resources, setResources] = useState([])
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [editingResource, setEditingResource] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [resourceImage, setResourceImage] = useState(null)
  const [resourceImagePreview, setResourceImagePreview] = useState('')

  const fetchResources = async () => {
    try {
      setLoading(true)
      const res = await apiFetch('/api/resources', { method: 'GET' }, token)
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
    if (token) {
      fetchResources()
    }
  }, [token])

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const q = search.toLowerCase()
      const matchesSearch =
        resource.name.toLowerCase().includes(q) ||
        resource.resourceCode.toLowerCase().includes(q) ||
        resource.building.toLowerCase().includes(q)

      const matchesCategory = filterCategory === 'All' || resource.category === filterCategory
      return matchesSearch && matchesCategory
    })
  }, [resources, search, filterCategory])

  const counts = useMemo(() => {
    return {
      available: resources.filter((r) => (r.status || '').toUpperCase() === 'AVAILABLE').length,
      booked: resources.filter((r) => (r.status || '').toUpperCase() === 'BOOKED').length,
      maintenance: resources.filter((r) => (r.status || '').toUpperCase() === 'MAINTENANCE').length,
    }
  }, [resources])

  const closeModal = () => {
    if (isSaving) return
    setIsModalOpen(false)
    setEditingResource(null)
    setForm(initialForm)
    setResourceImage(null)
    setResourceImagePreview('')
  }

  const openCreateModal = () => {
    setEditingResource(null)
    setForm(initialForm)
    setResourceImage(null)
    setResourceImagePreview('')
    setIsModalOpen(true)
  }

  const openEditModal = (resource) => {
    setEditingResource(resource)
    setForm({
      name: resource.name || '',
      category: resource.category || CATEGORY_OPTIONS[0],
      building: resource.building || '',
      floor: resource.floor || '',
      capacity: resource.capacity ?? '',
      status: resource.status || 'AVAILABLE',
    })
    setResourceImage(null)
    setResourceImagePreview(resource.imageUrl || '')
    setIsModalOpen(true)
  }

  const submitResource = async () => {
    if (!form.name.trim() || !form.building.trim() || !form.floor.trim()) {
      toast.error('Please fill all required fields')
      return
    }

    const payload = {
      resourceCode: editingResource?.resourceCode || '',
      name: form.name.trim(),
      category: form.category,
      building: form.building.trim(),
      floor: form.floor.trim(),
      capacity: form.capacity === '' ? null : Number(form.capacity),
      status: form.status,
    }

    if (payload.capacity !== null && Number.isNaN(payload.capacity)) {
      toast.error('Capacity must be a valid number')
      return
    }

    const formData = new FormData()
    formData.append('resource', new Blob([JSON.stringify(payload)], { type: 'application/json' }))
    if (resourceImage) {
      formData.append('resourceImage', resourceImage)
    }

    try {
      setIsSaving(true)
      const endpoint = editingResource ? `/api/resources/${editingResource.id}` : '/api/resources'
      const method = editingResource ? 'PUT' : 'POST'
      const res = await apiFetch(
        endpoint,
        {
          method,
          body: formData,
        },
        token
      )

      if (!res.ok) {
        throw new Error(await res.text())
      }

      const saved = await res.json()
      setResources((prev) => (
        editingResource
          ? prev.map((resource) => (resource.id === saved.id ? saved : resource))
          : [saved, ...prev]
      ))
      toast.success(editingResource ? 'Resource updated successfully' : 'Resource added successfully')
      closeModal()
    } catch (err) {
      toast.error(`Failed to ${editingResource ? 'update' : 'add'} resource: ${err.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  const deleteResource = async (resource) => {
    const confirmed = window.confirm(`Delete ${resource.name}? This action cannot be undone.`)
    if (!confirmed) {
      return
    }

    try {
      setDeletingId(resource.id)
      const res = await apiFetch(
        `/api/resources/${resource.id}`,
        { method: 'DELETE' },
        token
      )

      if (!res.ok) {
        throw new Error(await res.text())
      }

      setResources((prev) => prev.filter((item) => item.id !== resource.id))
      toast.success('Resource deleted successfully')
    } catch (err) {
      toast.error(`Failed to delete resource: ${err.message}`)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Manage Resources</h1>
          <p className="text-sm text-primary/50 mt-1">Add and manage campus resources used for student bookings</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Add Resource
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-light-border p-4">
          <p className="text-2xl font-bold text-primary">{counts.available}</p>
          <p className="text-xs text-primary/40">Available</p>
        </div>
        <div className="bg-white rounded-xl border border-light-border p-4">
          <p className="text-2xl font-bold text-primary">{counts.booked}</p>
          <p className="text-xs text-primary/40">Booked</p>
        </div>
        <div className="bg-white rounded-xl border border-light-border p-4">
          <p className="text-2xl font-bold text-primary">{counts.maintenance}</p>
          <p className="text-xs text-primary/40">Maintenance</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-light-border p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name, code, or building"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm"
        >
          <option value="All">All Categories</option>
          {CATEGORY_OPTIONS.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-light-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-light-border bg-light-input/50">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Image</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Code</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Name</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden md:table-cell">Location</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden sm:table-cell">Capacity</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Status</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {loading ? (
                <tr><td colSpan={8} className="px-5 py-8 text-sm text-primary/50">Loading resources...</td></tr>
              ) : filteredResources.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-8 text-sm text-primary/50">No resources found</td></tr>
              ) : (
                filteredResources.map((resource) => {
                  const normalizedStatus = (resource.status || '').toUpperCase()
                  const isDeleting = deletingId === resource.id
                  return (
                    <tr key={resource.id} className="hover:bg-light-input/30 transition-colors">
                      <td className="px-5 py-4">
                        <div className="w-11 h-11 rounded-xl overflow-hidden border border-light-border bg-light-input">
                          {resource.imageUrl ? (
                            <img src={resource.imageUrl} alt={resource.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-primary/30 text-[10px] font-semibold">No image</div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-primary/60">{resource.resourceCode}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-primary">{resource.name}</td>
                      <td className="px-5 py-4 text-sm text-primary/70">{resource.category}</td>
                      <td className="px-5 py-4 hidden md:table-cell text-sm text-primary/60">{resource.building} / {resource.floor}</td>
                      <td className="px-5 py-4 hidden sm:table-cell text-sm text-primary/60">{resource.capacity ?? '-'}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColor[normalizedStatus] || statusColor.MAINTENANCE}`}>
                          {statusLabel(normalizedStatus)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(resource)}
                            disabled={isSaving || isDeleting}
                            className="px-3 py-1.5 rounded-lg border border-light-border text-sm font-medium text-primary/70 hover:bg-light-input disabled:opacity-60"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteResource(resource)}
                            disabled={isSaving || isDeleting}
                            className="px-3 py-1.5 rounded-lg border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                          >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4 border-b border-light-border">
              <h2 className="text-lg font-bold text-primary">{editingResource ? 'Edit Resource' : 'Add Resource'}</h2>
              <p className="text-sm text-primary/50 mt-1">
                {editingResource ? 'Update the selected resource details' : 'Create a new resource for student booking'}
              </p>
            </div>

            <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-light-border text-sm"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{statusLabel(status)}</option>
                ))}
              </select>

              <p className="sm:col-span-2 text-xs text-primary/45 px-1">
                {editingResource
                  ? `Resource code: ${editingResource.resourceCode}`
                  : 'Resource code will be generated automatically after creation.'}
              </p>

              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Resource name"
                className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-light-border text-sm"
              />

              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-light-border text-sm"
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              <input
                value={form.building}
                onChange={(e) => setForm((p) => ({ ...p, building: e.target.value }))}
                placeholder="Building"
                className="px-3 py-2.5 rounded-xl border border-light-border text-sm"
              />
              <input
                value={form.floor}
                onChange={(e) => setForm((p) => ({ ...p, floor: e.target.value }))}
                placeholder="Floor"
                className="px-3 py-2.5 rounded-xl border border-light-border text-sm"
              />

              <input
                type="number"
                min={0}
                value={form.capacity}
                onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                placeholder="Capacity (optional)"
                className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-light-border text-sm"
              />

              <label className="sm:col-span-2 border border-dashed border-light-border rounded-xl p-3 bg-light-input/40 cursor-pointer hover:bg-light-input transition-colors">
                <div className="text-sm font-medium text-primary/70">Resource Image (optional)</div>
                <div className="text-xs text-primary/40 mt-1">PNG, JPG, JPEG</div>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setResourceImage(file)
                    setResourceImagePreview(URL.createObjectURL(file))
                  }}
                />
                {resourceImagePreview && (
                  <div className="mt-3 w-26 h-26 rounded-lg overflow-hidden border border-light-border bg-white">
                    <img src={resourceImagePreview} alt="Resource preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </label>
            </div>

            <div className="px-6 pb-6 flex gap-2">
              <button
                onClick={closeModal}
                disabled={isSaving}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-light-border text-primary/70"
              >
                Cancel
              </button>
              <button
                onClick={submitResource}
                disabled={isSaving}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : editingResource ? 'Save Changes' : 'Add Resource'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
