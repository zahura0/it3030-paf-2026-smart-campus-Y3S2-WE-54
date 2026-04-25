import { useEffect, useMemo, useState } from 'react'

// Fallback/mock facility cards used by the UI when needed.
const sampleFacilities = [
  { id: 'FAC-001', name: 'Main Academic Building', type: 'Academic', floors: 4, location: 'Block A, North Campus', resources: 18, status: 'Operational', amenities: ['Wi-Fi', 'CCTV', 'Air Conditioning', 'Elevator'], image: 'main_building.jpg' },
  { id: 'FAC-002', name: 'Computing Faculty Building', type: 'Academic', floors: 3, location: 'Block B, North Campus', resources: 12, status: 'Operational', amenities: ['Wi-Fi', 'CCTV', 'Server Room', 'Air Conditioning'], image: 'computing_building.jpg' },
  { id: 'FAC-003', name: 'Business Faculty Wing', type: 'Academic', floors: 2, location: 'Block C, East Campus', resources: 8, status: 'Operational', amenities: ['Wi-Fi', 'CCTV', 'Conference AV'], image: 'business_wing.jpg' },
  { id: 'FAC-004', name: 'Engineering Workshop Complex', type: 'Workshop', floors: 2, location: 'Block D, South Campus', resources: 15, status: 'Partial Maintenance', amenities: ['Wi-Fi', 'Safety Equipment', 'Ventilation', 'Heavy Machinery'], image: 'eng_workshop.jpg' },
  { id: 'FAC-005', name: 'Student Center', type: 'Common', floors: 2, location: 'Central Campus', resources: 6, status: 'Operational', amenities: ['Wi-Fi', 'Cafeteria', 'Lounge', 'ATM'], image: 'student_center.jpg' },
  { id: 'FAC-006', name: 'Library & Research Hub', type: 'Library', floors: 3, location: 'Block A, Central Campus', resources: 10, status: 'Operational', amenities: ['Wi-Fi', 'Silent Zones', 'CCTV', 'Study Rooms', 'Printers'], image: 'library.jpg' },
]
// Backend endpoints for resource and facility CRUD operations.
const API_BASE_URL = 'http://localhost:8080/api/resources'
const FACILITIES_API_BASE_URL = 'http://localhost:8080/api/facilities'

const resourceTypeOptions = ['ROOM', 'LAB', 'EQUIPMENT', 'LECTURE_HALL']
const resourceStatusOptions = ['AVAILABLE', 'IN_USE', 'MAINTENANCE']
const floorOptions = Array.from({ length: 12 }, (_, index) => String(index + 3))
const facilityFloorOptions = Array.from({ length: 14 }, (_, index) => String(index + 1))
const facilityOptions = [
  'New Building',
  'Main Academic Building',
  'Engineering Building',
]

const facultyOptions = [
  'Faculty of Computing',
  'Faculty of Business',
  'Faculty of Engineering',
  'Faculty of Humanities & Science',
  'Faculty of Architecture',
]

// Badge color maps used in tables/cards.
const statusColor = {
  Available: 'bg-green-50 text-green-700 border-green-200',
  'In Use': 'bg-blue-50 text-blue-700 border-blue-200',
  Maintenance: 'bg-red-50 text-red-700 border-red-200',
  Operational: 'bg-green-50 text-green-700 border-green-200',
  'Partial Maintenance': 'bg-amber-50 text-amber-700 border-amber-200',
}

const typeColor = {
  Room: 'bg-purple-50 text-purple-700',
  Lab: 'bg-amber-50 text-amber-700',
  Equipment: 'bg-cyan-50 text-cyan-700',
  'Lecture Hall': 'bg-indigo-50 text-indigo-700',
}

const facilityTypeColor = {
  Academic: 'bg-blue-50 text-blue-700',
  Workshop: 'bg-orange-50 text-orange-700',
  Common: 'bg-green-50 text-green-700',
  Library: 'bg-purple-50 text-purple-700',
}

// Select options used by the Add/Edit Facility modal.
const facilityStatusOptions = ['OPERATIONAL', 'PARTIAL_MAINTENANCE', 'UNDER_MAINTENANCE']
const operationalOptions = [
  { value: 'true', label: 'Operational' },
  { value: 'false', label: 'Not Operational' },
]
const amenityOptions = ['WI_FI', 'CCTV', 'AIR_CONDITIONING', 'ELEVATOR']

export default function ManageResources() {
  // UI state for tabs, dialogs, form data, API loading states, and validation messages.
  const [activeTab, setActiveTab] = useState('resources')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [selectedFacility, setSelectedFacility] = useState(null)
  const [resources, setResources] = useState([])
  const [isLoadingResources, setIsLoadingResources] = useState(false)
  const [resourceError, setResourceError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingResourceDbId, setEditingResourceDbId] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeletingResourceId, setIsDeletingResourceId] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [facilities, setFacilities] = useState([])
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false)
  const [facilityError, setFacilityError] = useState('')
  const [isAddFacilityModalOpen, setIsAddFacilityModalOpen] = useState(false)
  const [isEditFacilityMode, setIsEditFacilityMode] = useState(false)
  const [editingFacilityDbId, setEditingFacilityDbId] = useState(null)
  const [isSubmittingFacility, setIsSubmittingFacility] = useState(false)
  const [isDeletingFacilityId, setIsDeletingFacilityId] = useState(null)
  const [facilityFormErrors, setFacilityFormErrors] = useState({})
  const [facilityPhotoFile, setFacilityPhotoFile] = useState(null)
  const [facilityPhotoPreviewUrl, setFacilityPhotoPreviewUrl] = useState('')
  const [facilityFormData, setFacilityFormData] = useState({
    building: '',
    floor: '',
    type: '',
    location: '',
    floors: '',
    totalResources: '',
    status: '',
    operational: '',
    amenities: [],
    resourcesInFacility: '',
    pictureUrl: '',
  })
  // Form model for Add/Edit Resource modal.
  const [formData, setFormData] = useState({
    resourceId: '',
    resource: '',
    facility: '',
    floor: '',
    type: '',
    faculty: '',
    capacity: '',
    status: '',
  })

  // Normalizes enum-like values before sending to backend or mapping labels.
  const normalizeType = (type) => {
    if (!type) return ''
    return type.toString().trim().toUpperCase().replace(/\s+/g, '_')
  }

  const normalizeStatus = (status) => {
    if (!status) return ''
    return status.toString().trim().toUpperCase().replace(/\s+/g, '_')
  }

  // Converts normalized enum text (e.g., IN_USE) into user-facing labels (In Use).
  const toLabel = (value, normalizer) => {
    const normalized = normalizer(value)
    return normalized
      .split('_')
      .filter(Boolean)
      .map((segment) => segment.charAt(0) + segment.slice(1).toLowerCase())
      .join(' ')
  }
  const formatType = (type) => toLabel(type, normalizeType)

  const formatStatus = (status) => toLabel(status, normalizeStatus)

  const formatFacilityStatus = (status) => toLabel(status, normalizeStatus)

  const formatAmenity = (amenity) => toLabel(amenity, (value) => value)

  const formatFacilityCode = (facility) => {
    if (typeof facility?.id === 'number') {
      return `FAC-${String(facility.id).padStart(3, '0')}`
    }
    return facility?.id || 'FAC-000'
  }

  // Initial + refresh loaders for each tab.
  const loadResources = async () => {
    setIsLoadingResources(true)
    setResourceError('')
    try {
      const response = await fetch(API_BASE_URL)
      if (!response.ok) {
        throw new Error('Failed to load resources')
      }
      const data = await response.json()
      setResources(Array.isArray(data) ? data : [])
    } catch (error) {
      setResourceError(error.message || 'Unable to load resources right now')
    } finally {
      setIsLoadingResources(false)
    }
  }

  const loadFacilities = async () => {
    setIsLoadingFacilities(true)
    setFacilityError('')
    try {
      const response = await fetch(FACILITIES_API_BASE_URL)
      if (!response.ok) {
        throw new Error('Failed to load facilities')
      }
      const data = await response.json()
      setFacilities(Array.isArray(data) ? data : [])
    } catch (error) {
      setFacilityError(error.message || 'Unable to load facilities right now')
      setFacilities([])
    } finally {
      setIsLoadingFacilities(false)
    }
  }

  useEffect(() => {
    loadResources()
    loadFacilities()
  }, [])

  // Shared facility field setter that also clears field-level errors as users type.
  const onFacilityFormFieldChange = (field, value) => {
    setFacilityFormData((prev) => ({ ...prev, [field]: value }))
    setFacilityFormErrors((prev) => ({ ...prev, [field]: undefined, message: undefined }))
  }

  // Prevents symbol input for selected text fields while preserving spaces.
  const sanitizeAlphaNumericWithSpaces = (value, maxLength) => value.replace(/[^A-Za-z0-9 ]/g, '').slice(0, maxLength)

  // Adds/removes amenity chip values in a single handler.
  const toggleAmenity = (amenity) => {
    setFacilityFormData((prev) => {
      const exists = prev.amenities.includes(amenity)
      return {
        ...prev,
        amenities: exists ? prev.amenities.filter((item) => item !== amenity) : [...prev.amenities, amenity],
      }
    })
    setFacilityFormErrors((prev) => ({ ...prev, amenities: undefined, message: undefined }))
  }

  // Resets modal fields and safely releases object URLs to avoid memory leaks.
  const resetFacilityForm = () => {
    if (facilityPhotoPreviewUrl && facilityPhotoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(facilityPhotoPreviewUrl)
    }
    setFacilityPhotoFile(null)
    setFacilityPhotoPreviewUrl('')
    setFacilityFormData({
      building: '',
      floor: '',
      type: '',
      location: '',
      floors: '',
      totalResources: '',
      status: '',
      operational: '',
      amenities: [],
      resourcesInFacility: '',
      pictureUrl: '',
    })
    setFacilityFormErrors({})
  }

  const openAddFacilityModal = () => {
    resetFacilityForm()
    setIsEditFacilityMode(false)
    setEditingFacilityDbId(null)
    setIsAddFacilityModalOpen(true)
  }

  // Hydrates facility form with row values for edit mode.
  const openEditFacilityModal = (facility) => {
    if (!facility || typeof facility.id !== 'number') {
      setFacilityError('Cannot edit this facility because its database ID is missing')
      return
    }

    setIsEditFacilityMode(true)
    setEditingFacilityDbId(facility.id)
    setFacilityFormData({
      building: facility.building || '',
      floor: facility.floor != null ? String(facility.floor) : '',
      type: facility.type || '',
      location: facility.location || '',
      floors: facility.floors != null ? String(facility.floors) : '',
      totalResources: facility.totalResources != null ? String(facility.totalResources) : '',
      status: normalizeStatus(facility.status),
      operational: facility.operational == null ? '' : String(Boolean(facility.operational)),
      amenities: Array.isArray(facility.amenities) ? facility.amenities : [],
      resourcesInFacility: facility.resourcesInFacility || '',
      pictureUrl: facility.pictureUrl || '',
    })
    setFacilityPhotoFile(null)
    setFacilityPhotoPreviewUrl(facility.pictureUrl || '')
    setFacilityFormErrors({})
    setIsAddFacilityModalOpen(true)
  }

  const closeAddFacilityModal = () => {
    if (!isSubmittingFacility) {
      setIsAddFacilityModalOpen(false)
      setIsEditFacilityMode(false)
      setEditingFacilityDbId(null)
    }
  }

  // Client-side validation mirrors backend expectations for cleaner UX.
  const validateFacilityForm = () => {
    const errors = {}

    const alphaNumericWithSpacesPattern = /^[A-Za-z0-9 ]+$/

    if (facilityFormData.building.trim().length < 2 || facilityFormData.building.trim().length > 30) {
      errors.building = 'Building must be between 2 and 30 characters'
    } else if (!alphaNumericWithSpacesPattern.test(facilityFormData.building.trim())) {
      errors.building = 'Building can contain only letters, numbers, and spaces'
    }

    if (!facilityFloorOptions.includes(facilityFormData.floor)) {
      errors.floor = 'Floor must be selected from 1 to 14'
    }

    if (facilityFormData.type.trim().length < 2 || facilityFormData.type.trim().length > 30) {
      errors.type = 'Type must be between 2 and 30 characters'
    } else if (!alphaNumericWithSpacesPattern.test(facilityFormData.type.trim())) {
      errors.type = 'Type can contain only letters, numbers, and spaces'
    }

    if (facilityFormData.location.trim().length < 2 || facilityFormData.location.trim().length > 30) {
      errors.location = 'Location must be between 2 and 30 characters'
    } else if (!alphaNumericWithSpacesPattern.test(facilityFormData.location.trim())) {
      errors.location = 'Location can contain only letters, numbers, and spaces'
    }

    if (!/^\d{1,3}$/.test(facilityFormData.floors) || Number(facilityFormData.floors) < 1 || Number(facilityFormData.floors) > 100) {
      errors.floors = 'Floors must be between 1 and 100'
    }

    if (!/^\d{1,5}$/.test(facilityFormData.totalResources) || Number(facilityFormData.totalResources) < 0 || Number(facilityFormData.totalResources) > 10000) {
      errors.totalResources = 'Total Resources must be between 0 and 10000'
    }

    if (!facilityStatusOptions.includes(facilityFormData.status)) {
      errors.status = 'Status is required'
    }

    if (!['true', 'false'].includes(facilityFormData.operational)) {
      errors.operational = 'Operational state is required'
    }

    if (facilityFormData.amenities.length === 0) {
      errors.amenities = 'Select at least one amenity'
    }

    if (facilityFormData.resourcesInFacility.trim().length < 5 || facilityFormData.resourcesInFacility.trim().length > 100) {
      errors.resourcesInFacility = 'Resources in this Facility must be between 5 and 100 characters'
    }

    return errors
  }

  // Handles optional image selection and local preview generation.
  const onFacilityPhotoChange = (e) => {
    const selected = e.target.files?.[0]
    if (!selected) {
      return
    }

    if (!selected.type.toLowerCase().startsWith('image/')) {
      setFacilityFormErrors((prev) => ({ ...prev, photo: 'Only image files are allowed' }))
      return
    }

    if (facilityPhotoPreviewUrl && facilityPhotoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(facilityPhotoPreviewUrl)
    }

    const previewUrl = URL.createObjectURL(selected)
    setFacilityPhotoFile(selected)
    setFacilityPhotoPreviewUrl(previewUrl)
    setFacilityFormErrors((prev) => ({ ...prev, photo: undefined, message: undefined }))
  }

  // Creates/updates facility records, including optional image upload step.
  const handleSaveFacility = async (e) => {
    e.preventDefault()

    const clientErrors = validateFacilityForm()
    if (Object.keys(clientErrors).length > 0) {
      setFacilityFormErrors(clientErrors)
      return
    }

    setIsSubmittingFacility(true)
    setFacilityFormErrors({})

    try {
      let pictureUrl = facilityFormData.pictureUrl.trim()

      if (facilityPhotoFile) {
        const uploadData = new FormData()
        uploadData.append('photo', facilityPhotoFile)

        const uploadResponse = await fetch(`${FACILITIES_API_BASE_URL}/upload-photo`, {
          method: 'POST',
          body: uploadData,
        })

        const uploadResult = await uploadResponse.json().catch(() => ({}))
        if (!uploadResponse.ok) {
          setFacilityFormErrors({ message: uploadResult?.message || 'Failed to upload photo' })
          return
        }

        pictureUrl = uploadResult?.pictureUrl || ''
      }

      const payload = {
        building: facilityFormData.building.trim(),
        floor: Number(facilityFormData.floor),
        type: facilityFormData.type.trim(),
        location: facilityFormData.location.trim(),
        floors: Number(facilityFormData.floors),
        totalResources: Number(facilityFormData.totalResources),
        status: normalizeStatus(facilityFormData.status),
        operational: facilityFormData.operational === 'true',
        amenities: facilityFormData.amenities,
        resourcesInFacility: facilityFormData.resourcesInFacility.trim(),
        pictureUrl,
      }

      const isUpdateRequest = isEditFacilityMode && editingFacilityDbId != null
      const requestUrl = isUpdateRequest ? `${FACILITIES_API_BASE_URL}/${editingFacilityDbId}` : FACILITIES_API_BASE_URL
      const requestMethod = isUpdateRequest ? 'PUT' : 'POST'

      const response = await fetch(requestUrl, {
        method: requestMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const serverErrors = data?.errors || {}
        setFacilityFormErrors({
          ...serverErrors,
          message: data?.message || (isUpdateRequest ? 'Failed to update facility' : 'Failed to create facility'),
        })
        return
      }

      if (isUpdateRequest) {
        setFacilities((prev) => prev.map((item) => (item.id === data.id ? data : item)))
      } else {
        setFacilities((prev) => [...prev, data])
      }
      setIsAddFacilityModalOpen(false)
      setIsEditFacilityMode(false)
      setEditingFacilityDbId(null)
      resetFacilityForm()
    } catch {
      setFacilityFormErrors({ message: isEditFacilityMode ? 'Network error while updating facility' : 'Network error while creating facility' })
    } finally {
      setIsSubmittingFacility(false)
    }
  }

  // Deletes facility by db id and updates UI list optimistically on success.
  const handleDeleteFacility = async (facility) => {
    if (!facility || typeof facility.id !== 'number') {
      setFacilityError('Cannot delete this facility because its database ID is missing')
      return
    }

    const confirmed = window.confirm(`Delete facility ${facility.building || formatFacilityCode(facility)}?`)
    if (!confirmed) {
      return
    }

    setIsDeletingFacilityId(facility.id)
    setFacilityError('')

    try {
      const response = await fetch(`${FACILITIES_API_BASE_URL}/${facility.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.message || 'Failed to delete facility')
      }

      setFacilities((prev) => prev.filter((item) => item.id !== facility.id))
      if (selectedFacility?.id === facility.id) {
        setSelectedFacility(null)
      }
    } catch (error) {
      setFacilityError(error.message || 'Unable to delete facility')
    } finally {
      setIsDeletingFacilityId(null)
    }
  }

  // Resource modal validation rules.
  const validateForm = () => {
    const errors = {}

    if (!/^[A-Za-z0-9]{4}$/.test(formData.resourceId.trim())) {
      errors.resourceId = 'ID must be exactly 4 letters and/or numbers'
    }

    const resourceValue = formData.resource.trim()
    if (resourceValue.length < 1 || resourceValue.length > 30) {
      errors.resource = 'Resource must be between 1 and 30 characters'
    } else if (!/^[A-Za-z0-9]+$/.test(resourceValue)) {
      errors.resource = 'Resource can contain only letters and numbers'
    }

    if (!facilityOptions.includes(formData.facility)) {
      errors.facility = 'Facility is required'
    }

    if (!floorOptions.includes(formData.floor)) {
      errors.floor = 'Floor must be selected from 3 to 14'
    }

    if (!resourceTypeOptions.includes(formData.type)) {
      errors.type = 'Type is required'
    }

    if (!facultyOptions.includes(formData.faculty)) {
      errors.faculty = 'Faculty is required'
    }

    if (!/^\d{1,3}$/.test(formData.capacity)) {
      errors.capacity = 'Capacity must contain digits only'
    } else {
      const capacityNumber = Number(formData.capacity)
      if (!Number.isInteger(capacityNumber) || capacityNumber < 0 || capacityNumber > 500) {
        errors.capacity = 'Capacity must be between 0 and 500'
      }
    }

    if (!resourceStatusOptions.includes(formData.status)) {
      errors.status = 'Status is required'
    }

    return errors
  }

  // Shared resource field setter with inline error cleanup.
  const onFormFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFormErrors((prev) => ({ ...prev, [field]: undefined, message: undefined }))
  }

  const resetForm = () => {
    setFormData({
      resourceId: '',
      resource: '',
      facility: '',
      floor: '',
      type: '',
      faculty: '',
      capacity: '',
      status: '',
    })
    setFormErrors({})
  }

  const openAddResourceModal = () => {
    resetForm()
    setIsEditMode(false)
    setEditingResourceDbId(null)
    setIsAddModalOpen(true)
  }

  const openEditResourceModal = (resource) => {
    setIsEditMode(true)
    setEditingResourceDbId(resource.id)
    setFormData({
      resourceId: resource.resourceId || '',
      resource: resource.resource || '',
      facility: resource.facility || '',
      floor: resource.floor ? String(resource.floor) : '',
      type: normalizeType(resource.type),
      faculty: resource.faculty || '',
      capacity: resource.capacity != null ? String(resource.capacity) : '',
      status: normalizeStatus(resource.status),
    })
    setFormErrors({})
    setIsAddModalOpen(true)
  }

  const closeAddResourceModal = () => {
    if (!isSubmitting) {
      setIsAddModalOpen(false)
      setIsEditMode(false)
      setEditingResourceDbId(null)
    }
  }

  // Creates/updates resource records.
  const handleSaveResource = async (e) => {
    e.preventDefault()

    const clientErrors = validateForm()
    if (Object.keys(clientErrors).length > 0) {
      setFormErrors(clientErrors)
      return
    }

    setIsSubmitting(true)
    setFormErrors({})

    try {
      const payload = {
        resourceId: formData.resourceId.trim(),
        resource: formData.resource.trim(),
        facility: formData.facility.trim(),
        floor: formData.floor.trim(),
        type: normalizeType(formData.type),
        faculty: formData.faculty.trim(),
        capacity: Number(formData.capacity),
        status: normalizeStatus(formData.status),
      }

      const isUpdateRequest = isEditMode && editingResourceDbId != null
      const requestUrl = isUpdateRequest ? `${API_BASE_URL}/${editingResourceDbId}` : API_BASE_URL
      const requestMethod = isUpdateRequest ? 'PUT' : 'POST'

      const response = await fetch(requestUrl, {
        method: requestMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const serverErrors = data?.errors || {}
        setFormErrors({
          ...serverErrors,
          message: data?.message || 'Failed to create resource',
        })
        return
      }

      if (isUpdateRequest) {
        setResources((prev) => prev.map((item) => (item.id === data.id ? data : item)))
      } else {
        setResources((prev) => [...prev, data])
      }
      setIsAddModalOpen(false)
      setIsEditMode(false)
      setEditingResourceDbId(null)
      resetForm()
    } catch {
      setFormErrors({ message: isEditMode ? 'Network error while updating resource' : 'Network error while creating resource' })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Deletes a resource from backend and local state.
  const handleDeleteResource = async (resource) => {
    if (!resource?.id) {
      setResourceError('Cannot delete this resource because its database ID is missing')
      return
    }

    const confirmed = window.confirm(`Delete resource ${resource.resourceId}?`)
    if (!confirmed) {
      return
    }

    setIsDeletingResourceId(resource.id)
    setResourceError('')

    try {
      const response = await fetch(`${API_BASE_URL}/${resource.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.message || 'Failed to delete resource')
      }

      setResources((prev) => prev.filter((item) => item.id !== resource.id))
    } catch (error) {
      setResourceError(error.message || 'Unable to delete resource')
    } finally {
      setIsDeletingResourceId(null)
    }
  }

  const filteredResources = useMemo(() => resources.filter((r) => {
    const q = search.trim().toLowerCase()
    const resourceName = String(r.resource ?? '').toLowerCase()
    const resourceId = String(r.resourceId ?? '').toLowerCase()
    const type = formatType(r.type)
    const matchSearch = q === '' || resourceId.includes(q) || resourceName.includes(q)
    const matchType = filterType === 'All' || type === filterType
    return matchSearch && matchType
  }), [resources, search, filterType])

  const facilitiesData = facilities

  const filteredFacilities = facilitiesData.filter((f) => {
    const q = search.toLowerCase()
    const building = String(f.building || f.name || '').toLowerCase()
    const code = String(formatFacilityCode(f)).toLowerCase()
    const location = String(f.location || '').toLowerCase()
    return building.includes(q) || code.includes(q) || location.includes(q)
  })

  const availableCount = resources.filter((r) => formatStatus(r.status) === 'Available').length
  const inUseCount = resources.filter((r) => formatStatus(r.status) === 'In Use').length
  const maintenanceCount = resources.filter((r) => formatStatus(r.status) === 'Maintenance').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Facilities & Resources</h1>
          <p className="text-sm text-primary/50 mt-1">Manage campus facilities catalogue and resource inventory</p>
        </div>
        <button
          onClick={activeTab === 'resources' ? openAddResourceModal : openAddFacilityModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          {activeTab === 'resources' ? 'Add Resource' : 'Add Facility'}
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 bg-white rounded-xl border border-light-border p-1 w-fit">
        <button
          onClick={() => { setActiveTab('resources'); setSearch(''); setFilterType('All') }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'resources' ? 'bg-primary text-white shadow-sm' : 'text-primary/60 hover:text-primary'}`}
        >
          Resources ({resources.length})
        </button>
        <button
          onClick={() => { setActiveTab('facilities'); setSearch(''); setFilterType('All') }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'facilities' ? 'bg-primary text-white shadow-sm' : 'text-primary/60 hover:text-primary'}`}
        >
          Facilities ({facilitiesData.length})
        </button>
      </div>

      {/* Stats Row */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{availableCount}</p>
              <p className="text-xs text-gray-500">Available</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{inUseCount}</p>
              <p className="text-xs text-gray-500">In Use</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.049.58.025 1.193-.14 1.743" /></svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{maintenanceCount}</p>
              <p className="text-xs text-gray-500">Maintenance</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-light-border p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
          <input
            type="text"
            placeholder={activeTab === 'resources' ? 'Search resources by name or ID...' : 'Search facilities by name, ID, or location...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none focus:border-primary/30 transition-colors"
          />
        </div>
        {activeTab === 'resources' && (
          <div className="flex gap-2">
            {['All', 'Room', 'Lab', 'Equipment', 'Lecture Hall'].map((t) => (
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
        )}
      </div>

      {/* Resources Table */}
      {activeTab === 'resources' && (
        <div className="bg-white rounded-2xl border border-light-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-light-border bg-light-input/50">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">ID</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Resource</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Type</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden lg:table-cell">Facility / Floor</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden md:table-cell">Faculty</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider hidden sm:table-cell">Capacity</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Status</th>
                  <th className="text-right px-6 py-3.5 text-xs font-semibold text-primary/40 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border">
                {filteredResources.map((r) => (
                  <tr key={r.id || r.resourceId} className="hover:bg-light-input/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-primary/50">{r.resourceId}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-primary">{r.resource}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${typeColor[formatType(r.type)]}`}>{formatType(r.type)}</span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <p className="text-sm text-primary/60">{r.facility || '-'}</p>
                      <p className="text-xs text-primary/40">{r.floor || '-'}</p>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <p className="text-sm text-primary/60">{r.faculty}</p>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <p className="text-sm text-primary/60">{r.capacity}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColor[formatStatus(r.status)]}`}>{formatStatus(r.status)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditResourceModal(r)}
                          className="p-2 rounded-lg hover:bg-primary/5 text-primary/40 hover:text-primary transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>
                        </button>
                        <button
                          onClick={() => handleDeleteResource(r)}
                          className="p-2 rounded-lg hover:bg-red-50 text-primary/40 hover:text-red-500 transition-colors disabled:opacity-60"
                          title="Delete"
                          disabled={isDeletingResourceId === r.id}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {isLoadingResources && (
            <div className="py-12 text-center">
              <p className="text-sm text-primary/40">Loading resources...</p>
            </div>
          )}
          {resourceError && !isLoadingResources && (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-red-500">{resourceError}</p>
              <button onClick={loadResources} className="text-xs px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Retry</button>
            </div>
          )}
          {filteredResources.length === 0 && !isLoadingResources && !resourceError && (
            <div className="py-12 text-center">
              <p className="text-sm text-primary/40">No resources found</p>
            </div>
          )}
        </div>
      )}

      {/* Facilities Catalogue */}
      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFacilities.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-light-border overflow-hidden hover:shadow-md transition-shadow">
              {/* Facility Image Placeholder */}
              <div className="h-36 bg-linear-to-br from-primary/5 to-accent-orange/5 flex items-center justify-center relative overflow-hidden">
                {f.pictureUrl || f.image ? (
                  <img
                    src={f.pictureUrl || f.image}
                    alt={f.building || f.name || 'Facility'}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : null}
                <svg className="w-12 h-12 text-primary/15 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 7.5h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" /></svg>
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${facilityTypeColor[f.type] || 'bg-slate-50 text-slate-700'}`}>{f.type}</span>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusColor[formatFacilityStatus(f.status)] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>{formatFacilityStatus(f.status)}</span>
                </div>
                <span className="absolute top-3 right-3 font-mono text-xs text-primary/30 bg-white/80 px-2 py-0.5 rounded">{formatFacilityCode(f)}</span>
              </div>
              {/* Facility Info */}
              <div className="p-5 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-primary">{f.building || f.name}</h3>
                  <p className="text-xs text-primary/50 mt-0.5">{f.location}</p>
                </div>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-primary/40 text-xs">Floors</span>
                    <p className="font-semibold text-primary">{f.floors}</p>
                  </div>
                  <div>
                    <span className="text-primary/40 text-xs">Resources</span>
                    <p className="font-semibold text-primary">{f.totalResources || f.resources}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(f.amenities || []).map((a) => (
                    <span key={a} className="text-[11px] px-2 py-0.5 bg-gray-50 text-gray-600 rounded-md border border-gray-100">{formatAmenity(a)}</span>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => setSelectedFacility(f)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => openEditFacilityModal(f)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-light-border text-primary/60 hover:bg-primary/5 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteFacility(f)}
                    disabled={isDeletingFacilityId === f.id}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-60"
                  >
                    {isDeletingFacilityId === f.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredFacilities.length === 0 && !isLoadingFacilities && !facilityError && (
            <div className="col-span-2 py-12 text-center">
              <p className="text-sm text-primary/40">No facilities found</p>
            </div>
          )}
          {isLoadingFacilities && (
            <div className="col-span-2 py-12 text-center">
              <p className="text-sm text-primary/40">Loading facilities...</p>
            </div>
          )}
          {facilityError && !isLoadingFacilities && (
            <div className="col-span-2 py-12 text-center space-y-2">
              <p className="text-sm text-red-500">{facilityError}</p>
              <button onClick={loadFacilities} className="text-xs px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Retry</button>
            </div>
          )}
        </div>
      )}

      {/* Facility Detail Modal */}
      {selectedFacility && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedFacility(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-primary">{selectedFacility.building || selectedFacility.name} - Floor {selectedFacility.floor || '-'}</h2>
                <span className="font-mono text-xs text-primary/40">{formatFacilityCode(selectedFacility)}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditFacilityModal(selectedFacility)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-light-border text-primary/60 hover:bg-primary/5 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteFacility(selectedFacility)}
                  disabled={isDeletingFacilityId === selectedFacility.id}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-60"
                >
                  {isDeletingFacilityId === selectedFacility.id ? 'Deleting...' : 'Delete'}
                </button>
                <button onClick={() => setSelectedFacility(null)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <div className="px-6 py-5 space-y-4">
              {(selectedFacility.pictureUrl || selectedFacility.image) && (
                <div className="rounded-xl overflow-hidden border border-light-border">
                  <img src={selectedFacility.pictureUrl || selectedFacility.image} alt={selectedFacility.building || 'Facility'} className="w-full h-44 object-cover" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Type</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.type}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Location</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.location}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Floor</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.floor || '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Floors</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.floors}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Total Resources</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.totalResources || selectedFacility.resources}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Status</p>
                  <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${statusColor[formatFacilityStatus(selectedFacility.status)] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>{formatFacilityStatus(selectedFacility.status)}</span>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Operational</p>
                  <p className="text-sm font-medium text-gray-900">{selectedFacility.operational == null ? '-' : selectedFacility.operational ? 'Operational' : 'Not Operational'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Amenities</p>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedFacility.amenities || []).map((a) => (
                    <span key={a} className="text-xs px-2.5 py-1 bg-primary/5 text-primary rounded-lg">{formatAmenity(a)}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Resources in this Facility</p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <div>
                      <span className="text-sm font-medium text-gray-800">{selectedFacility.resourcesInFacility || 'Resource linking not configured'}</span>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full border bg-gray-100 text-gray-600 border-gray-200">Info</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddFacilityModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeAddFacilityModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-primary">{isEditFacilityMode ? 'Edit Facility' : 'Add Facility'}</h2>
                <p className="text-xs text-primary/40 mt-0.5">{facilityFormData.building || 'Building'} - Floor {facilityFormData.floor || '-'}</p>
              </div>
              <button onClick={closeAddFacilityModal} className="text-gray-400 hover:text-gray-600" disabled={isSubmittingFacility}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleSaveFacility} className="px-6 py-5 space-y-4">
              {facilityFormErrors.message && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {facilityFormErrors.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Building</label>
                  <input
                    type="text"
                    value={facilityFormData.building}
                    onChange={(e) => onFacilityFormFieldChange('building', sanitizeAlphaNumericWithSpaces(e.target.value, 30))}
                    maxLength={30}
                    placeholder="Main Academic Building"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.building ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.building && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.building}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Floor</label>
                  <select
                    value={facilityFormData.floor}
                    onChange={(e) => onFacilityFormFieldChange('floor', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.floor ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select floor</option>
                    {facilityFloorOptions.map((floor) => (
                      <option key={floor} value={floor}>{floor}</option>
                    ))}
                  </select>
                  {facilityFormErrors.floor && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.floor}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Type</label>
                  <input
                    type="text"
                    value={facilityFormData.type}
                    onChange={(e) => onFacilityFormFieldChange('type', sanitizeAlphaNumericWithSpaces(e.target.value, 30))}
                    maxLength={30}
                    placeholder="Academic"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.type ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.type && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.type}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Location</label>
                  <input
                    type="text"
                    value={facilityFormData.location}
                    onChange={(e) => onFacilityFormFieldChange('location', sanitizeAlphaNumericWithSpaces(e.target.value, 30))}
                    maxLength={30}
                    placeholder="Block A, North Campus"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.location ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.location && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.location}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Floors</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={facilityFormData.floors}
                    onChange={(e) => onFacilityFormFieldChange('floors', e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="4"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.floors ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.floors && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.floors}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Total Resources</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={5}
                    value={facilityFormData.totalResources}
                    onChange={(e) => onFacilityFormFieldChange('totalResources', e.target.value.replace(/\D/g, '').slice(0, 5))}
                    placeholder="18"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.totalResources ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.totalResources && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.totalResources}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Status</label>
                  <select
                    value={facilityFormData.status}
                    onChange={(e) => onFacilityFormFieldChange('status', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${facilityFormErrors.status ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select status</option>
                    {facilityStatusOptions.map((status) => (
                      <option key={status} value={status}>{formatFacilityStatus(status)}</option>
                    ))}
                  </select>
                  {facilityFormErrors.status && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.status}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Operational</label>
                  <select
                    value={facilityFormData.operational}
                    onChange={(e) => onFacilityFormFieldChange('operational', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${facilityFormErrors.operational ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select state</option>
                    {operationalOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  {facilityFormErrors.operational && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.operational}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-primary/60 mb-1">Amenities (Wi-Fi, CCTV, Air Conditioning, Elevator)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {amenityOptions.map((amenity) => (
                      <label key={amenity} className="inline-flex items-center gap-2 rounded-lg border border-light-border px-3 py-2 text-sm text-primary/70">
                        <input
                          type="checkbox"
                          checked={facilityFormData.amenities.includes(amenity)}
                          onChange={() => toggleAmenity(amenity)}
                          className="rounded border-light-border"
                        />
                        {formatAmenity(amenity)}
                      </label>
                    ))}
                  </div>
                  {facilityFormErrors.amenities && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.amenities}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-primary/60 mb-1">Resources in this Facility</label>
                  <textarea
                    value={facilityFormData.resourcesInFacility}
                    onChange={(e) => onFacilityFormFieldChange('resourcesInFacility', e.target.value)}
                    maxLength={100}
                    rows={4}
                    placeholder="Lecture Hall A, Lab 1, Lab 2, Server Room"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${facilityFormErrors.resourcesInFacility ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {facilityFormErrors.resourcesInFacility && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.resourcesInFacility}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-primary/60 mb-1">Facility Picture</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onFacilityPhotoChange}
                    className="w-full px-3 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
                  />
                  {facilityPhotoPreviewUrl && (
                    <div className="mt-3 rounded-xl overflow-hidden border border-light-border">
                      <img src={facilityPhotoPreviewUrl} alt="Facility preview" className="w-full h-40 object-cover" />
                    </div>
                  )}
                  <input
                    type="hidden"
                    value={facilityFormData.pictureUrl}
                    onChange={(e) => onFacilityFormFieldChange('pictureUrl', e.target.value)}
                  />
                  {facilityFormErrors.photo && <p className="text-xs text-red-500 mt-1">{facilityFormErrors.photo}</p>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="button" onClick={closeAddFacilityModal} disabled={isSubmittingFacility} className="px-4 py-2 rounded-lg text-sm font-medium border border-light-border text-primary/60 hover:bg-primary/5 transition-colors disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmittingFacility} className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {isSubmittingFacility ? 'Saving...' : isEditFacilityMode ? 'Update Facility' : 'Save Facility'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeAddResourceModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-primary">{isEditMode ? 'Edit Resource' : 'Add Resource'}</h2>
                <p className="text-xs text-primary/40 mt-0.5">ID, Resource, Type, Faculty, Capacity, Status</p>
              </div>
              <button onClick={closeAddResourceModal} className="text-gray-400 hover:text-gray-600" disabled={isSubmitting}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="px-6 py-5 space-y-4">
              {formErrors.message && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formErrors.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">ID</label>
                  <input
                    type="text"
                    value={formData.resourceId}
                    maxLength={4}
                    onChange={(e) => {
                      const nextValue = e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 4)
                      if (/^[A-Za-z0-9]{0,4}$/.test(nextValue)) {
                        onFormFieldChange('resourceId', nextValue)
                      }
                    }}
                    placeholder="A101"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${formErrors.resourceId ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {formErrors.resourceId && <p className="text-xs text-red-500 mt-1">{formErrors.resourceId}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Resource</label>
                  <input
                    type="text"
                    value={formData.resource}
                    onChange={(e) => {
                      const nextValue = e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 30)
                      onFormFieldChange('resource', nextValue)
                    }}
                    maxLength={30}
                    placeholder="Lecture Hall 101"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${formErrors.resource ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {formErrors.resource && <p className="text-xs text-red-500 mt-1">{formErrors.resource}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Facility</label>
                  <select
                    value={formData.facility}
                    onChange={(e) => onFormFieldChange('facility', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${formErrors.facility ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select facility</option>
                    {facilityOptions.map((facility) => (
                      <option key={facility} value={facility}>{facility}</option>
                    ))}
                  </select>
                  {formErrors.facility && <p className="text-xs text-red-500 mt-1">{formErrors.facility}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Floor</label>
                  <select
                    value={formData.floor}
                    onChange={(e) => onFormFieldChange('floor', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${formErrors.floor ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select floor</option>
                    {floorOptions.map((floor) => (
                      <option key={floor} value={floor}>{floor}</option>
                    ))}
                  </select>
                  {formErrors.floor && <p className="text-xs text-red-500 mt-1">{formErrors.floor}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => onFormFieldChange('type', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${formErrors.type ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select type</option>
                    {resourceTypeOptions.map((type) => (
                      <option key={type} value={type}>{formatType(type)}</option>
                    ))}
                  </select>
                  {formErrors.type && <p className="text-xs text-red-500 mt-1">{formErrors.type}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Faculty</label>
                  <select
                    value={formData.faculty}
                    onChange={(e) => onFormFieldChange('faculty', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${formErrors.faculty ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select faculty</option>
                    {facultyOptions.map((faculty) => (
                      <option key={faculty} value={faculty}>{faculty}</option>
                    ))}
                  </select>
                  {formErrors.faculty && <p className="text-xs text-red-500 mt-1">{formErrors.faculty}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Capacity</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    min={0}
                    max={500}
                    step={1}
                    maxLength={3}
                    value={formData.capacity}
                    onKeyDown={(e) => {
                      if (e.key === '-' || e.key === '+' || e.key === 'e' || e.key === 'E') {
                        e.preventDefault()
                      }
                    }}
                    onPaste={(e) => {
                      const pastedText = e.clipboardData.getData('text')
                      if (!/^\d*$/.test(pastedText)) {
                        e.preventDefault()
                      }
                    }}
                    onChange={(e) => {
                      const nextValue = e.target.value.replace(/\D/g, '').slice(0, 3)
                      if (/^\d{0,3}$/.test(nextValue) && (nextValue === '' || Number(nextValue) <= 500)) {
                        onFormFieldChange('capacity', nextValue)
                      }
                    }}
                    placeholder="60"
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary placeholder-primary/30 focus:outline-none transition-colors ${formErrors.capacity ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  />
                  {formErrors.capacity && <p className="text-xs text-red-500 mt-1">{formErrors.capacity}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-primary/60 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => onFormFieldChange('status', e.target.value)}
                    className={`w-full px-3 py-2.5 bg-light-input border rounded-xl text-sm text-primary focus:outline-none transition-colors ${formErrors.status ? 'border-red-300' : 'border-light-border focus:border-primary/30'}`}
                  >
                    <option value="">Select status</option>
                    {resourceStatusOptions.map((status) => (
                      <option key={status} value={status}>{formatStatus(status)}</option>
                    ))}
                  </select>
                  {formErrors.status && <p className="text-xs text-red-500 mt-1">{formErrors.status}</p>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="button" onClick={closeAddResourceModal} disabled={isSubmitting} className="px-4 py-2 rounded-lg text-sm font-medium border border-light-border text-primary/60 hover:bg-primary/5 transition-colors disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : isEditMode ? 'Update Resource' : 'Save Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
