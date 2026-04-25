import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { apiFetch } from '../../utils/api.js'
import { toStatusLabel } from '../../utils/auth.js'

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

const rejectionReasons = [
  'Invalid student ID or mismatched records',
  'Incomplete or missing required documents',
  'Duplicate application detected',
  'Student ID photo is unclear or unreadable',
  'Contact information could not be verified',
]

export default function StudentApplications() {
  const { token } = useAuth()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [approveTarget, setApproveTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [emailMessage, setEmailMessage] = useState('')
  const [isApproving, setIsApproving] = useState(false)

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const res = await apiFetch('/api/admin/applications', { method: 'GET' }, token)
      if (!res.ok) {
        const err = await res.text()
        throw new Error(err || 'Failed to load applications')
      }
      const data = await res.json()
      const normalized = (data || []).map((s) => ({
        ...s,
        status: toStatusLabel(s.applicationStatus),
      }))
      setStudents(normalized)
    } catch (err) {
      toast.error(`Failed to load applications: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchApplications()
    }
  }, [token])

  const filtered = students.filter((s) => {
    const q = search.toLowerCase()
    const matchSearch =
      s.fullName.toLowerCase().includes(q) ||
      s.studentEmail.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q)
    const matchStatus = filterStatus === 'All' || s.status === filterStatus
    return matchSearch && matchStatus
  })

  const updateStatus = async (id, newStatus, reason = '') => {
    try {
      const res = await apiFetch(
        `/api/admin/applications/${id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus.toUpperCase(), reason }),
        },
        token
      )

      if (!res.ok) {
        const err = await res.text()
        throw new Error(err || 'Failed to update application status')
      }

      const data = await res.json()
      const updatedUser = data?.user

      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s
          if (!updatedUser) return { ...s, status: newStatus }
          return {
            ...s,
            ...updatedUser,
            status: toStatusLabel(updatedUser.applicationStatus),
          }
        })
      )

      const sent = Boolean(data?.emailSent)
      const message = data?.emailMessage || ''
      if (newStatus === 'Approved' || newStatus === 'Rejected') {
        if (sent) {
          toast.success(message || `Application ${newStatus.toLowerCase()} and email submitted`)
        } else {
          toast((message || `Application ${newStatus.toLowerCase()} but email was not sent`), {
            icon: '⚠️',
            style: { background: '#fff', color: '#9a3412', fontWeight: 600 },
          })
        }
      } else {
        toast.success(`Application ${newStatus.toLowerCase()} successfully`)
      }

      return { ok: true, emailSent: sent, emailMessage: message }
    } catch (err) {
      toast.error(`Failed to update application: ${err.message}`)
      return { ok: false, emailSent: false, emailMessage: '' }
    }
  }

  const openRejectModal = (student) => {
    setRejectTarget(student)
    setRejectReason('')
    setCustomReason('')
    setEmailSent(false)
    setEmailMessage('')
  }

  const openApproveModal = (student) => {
    setApproveTarget(student)
  }

  const closeApproveModal = () => {
    if (isApproving) return
    setApproveTarget(null)
  }

  const confirmApprove = async () => {
    if (!approveTarget) return
    setIsApproving(true)
    const result = await updateStatus(approveTarget.id, 'Approved')
    setIsApproving(false)
    if (result.ok) {
      setApproveTarget(null)
    }
  }

  const confirmReject = () => {
    const reason = rejectReason === 'custom' ? customReason : rejectReason
    if (!reason.trim()) return
    updateStatus(rejectTarget.id, 'Rejected', reason).then((result) => {
      if (!result.ok) return
      setStudents((prev) => prev.map((s) => (s.id === rejectTarget.id ? { ...s, rejectionReason: reason } : s)))
      setEmailSent(result.emailSent)
      setEmailMessage(result.emailMessage)
    })
  }

  const closeRejectModal = () => {
    setRejectTarget(null)
    setRejectReason('')
    setCustomReason('')
    setEmailSent(false)
    setEmailMessage('')
  }

  const pendingCount = students.filter((s) => s.status === 'Pending').length
  const approvedCount = students.filter((s) => s.status === 'Approved').length
  const rejectedCount = students.filter((s) => s.status === 'Rejected').length

  return (
    <div className="space-y-6">
      {isApproving && (
        <div className="fixed inset-0 z-60 bg-black/35 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-light-border px-6 py-5 flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-sm font-semibold text-primary">Approving student account...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Student Applications</h1>
        <p className="text-sm text-primary/50 mt-1">Review and manage student sign-up requests</p>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-light-border p-4 text-sm text-primary/60">
          Loading applications...
        </div>
      )}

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
                    <p className="text-xs text-primary/60 max-w-50 truncate" title={s.programme}>{s.programme}</p>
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
                            onClick={() => openApproveModal(s)}
                            className="p-2 rounded-lg hover:bg-green-50 text-primary/40 hover:text-green-600 transition-colors"
                            title="Approve"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                          </button>
                          <button
                            onClick={() => openRejectModal(s)}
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

      {/* Rejection Reason Modal */}
      {rejectTarget && createPortal(
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-300 flex items-center justify-center p-4" onClick={closeRejectModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            {!emailSent ? (
              <>
                {/* Modal Header */}
                <div className="px-6 pt-6 pb-4">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                      <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-gray-900">Reject Application</h2>
                      <p className="text-xs text-gray-400">This action will notify the student via email</p>
                    </div>
                  </div>
                </div>

                {/* Student Info */}
                <div className="px-6 pb-4">
                  <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">{rejectTarget.fullName.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{rejectTarget.fullName}</p>
                      <p className="text-xs text-gray-400">{rejectTarget.studentId} &middot; {rejectTarget.studentEmail}</p>
                    </div>
                  </div>
                </div>

                {/* Reason Selection */}
                <div className="px-6 pb-4">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason for Rejection</label>
                  <div className="mt-2 space-y-2">
                    {rejectionReasons.map((reason) => (
                      <label
                        key={reason}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          rejectReason === reason
                            ? 'border-red-300 bg-red-50/50'
                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="rejectReason"
                          checked={rejectReason === reason}
                          onChange={() => setRejectReason(reason)}
                          className="accent-red-500"
                        />
                        <span className="text-sm text-gray-700">{reason}</span>
                      </label>
                    ))}
                    <label
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        rejectReason === 'custom'
                          ? 'border-red-300 bg-red-50/50'
                          : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="rejectReason"
                        checked={rejectReason === 'custom'}
                        onChange={() => setRejectReason('custom')}
                        className="accent-red-500"
                      />
                      <span className="text-sm text-gray-700">Other (specify below)</span>
                    </label>
                    {rejectReason === 'custom' && (
                      <textarea
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        placeholder="Enter the specific reason for rejection..."
                        rows={3}
                        className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 resize-none"
                      />
                    )}
                  </div>
                </div>

                {/* Email Preview */}
                <div className="px-6 pb-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
                    <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>
                    <div>
                      <p className="text-xs font-semibold text-amber-800">Email notification will be sent to:</p>
                      <p className="text-xs text-amber-700 mt-0.5">{rejectTarget.studentEmail}</p>
                      <p className="text-xs text-amber-600 mt-1">The student will be informed of the rejection reason and invited to re-apply with corrected information.</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-6 pb-6 flex gap-2">
                  <button
                    onClick={closeRejectModal}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmReject}
                    disabled={!rejectReason || (rejectReason === 'custom' && !customReason.trim())}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Reject & Send Email
                  </button>
                </div>
              </>
            ) : (
              /* Rejection Confirmation */
              <div className="px-6 py-8 text-center">
                <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900">Application Rejected</h3>
                <p className="text-sm text-gray-500 mt-1 mb-4">
                  {emailSent ? 'The student has been notified via email' : 'Application was rejected, but email could not be delivered'}
                </p>

                <div className="bg-gray-50 rounded-xl p-4 text-left mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75H6.912a2.25 2.25 0 0 0-2.15 1.588L2.35 13.177a2.25 2.25 0 0 0-.1.661V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 0 0-2.15-1.588H15M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859" /></svg>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Sent</span>
                  </div>
                  <p className="text-sm text-gray-700"><span className="font-medium">To:</span> {rejectTarget.studentEmail}</p>
                  <p className="text-sm text-gray-700 mt-1"><span className="font-medium">Subject:</span> Application Status Update — Action Required</p>
                  <p className="text-sm text-gray-500 mt-2"><span className="font-medium text-gray-700">Reason:</span> {rejectReason === 'custom' ? customReason : rejectReason}</p>
                  {emailMessage && <p className="text-xs text-gray-500 mt-2">{emailMessage}</p>}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-left mb-5">
                  <p className="text-xs text-blue-700"><span className="font-semibold">Re-apply link included:</span> The student can re-submit their application with corrected details through the sign-up page.</p>
                </div>

                <button
                  onClick={closeRejectModal}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90 transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}

      {/* Approval Confirmation Modal */}
      {approveTarget && createPortal(
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-300 flex items-center justify-center p-4" onClick={closeApproveModal}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Approve Student Account</h2>
                  <p className="text-xs text-gray-400">The student will be able to log in immediately</p>
                </div>
              </div>
            </div>

            <div className="px-6 pb-4">
              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">{approveTarget.fullName.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{approveTarget.fullName}</p>
                  <p className="text-xs text-gray-400">{approveTarget.studentId} &middot; {approveTarget.studentEmail}</p>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-2">
              <button
                onClick={closeApproveModal}
                disabled={isApproving}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmApprove}
                disabled={isApproving}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isApproving ? 'Approving...' : 'Confirm Approval'}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
