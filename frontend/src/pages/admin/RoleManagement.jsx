import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { apiFetch } from '../../utils/api.js'
import { normalizeRole, toRoleLabel, toStatusLabel } from '../../utils/auth.js'

const roleTemplates = [
  { name: 'Admin', description: 'Full system access, user management, resource management, all settings', permissions: ['All'], color: 'bg-red-50 text-red-700 border-red-200' },
  { name: 'Technician', description: 'View assigned incidents, update repair status, add technician notes', permissions: ['View Assigned Incidents', 'Update Incident Status', 'Add Technician Notes'], color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { name: 'Student', description: 'Book resources, report incidents, view own bookings and notifications', permissions: ['Book Resources', 'Report Incidents', 'View Own Bookings', 'View Notifications'], color: 'bg-green-50 text-green-700 border-green-200' },
]

const roleColor = {
  Admin: 'bg-red-50 text-red-700',
  Technician: 'bg-cyan-50 text-cyan-700',
  Student: 'bg-green-50 text-green-700',
}

const authProviderIcon = {
  Local: '🔑',
  'Google OAuth': '🟢',
  'Microsoft OAuth': '🔵',
}

const statusStyle = {
  Active: 'bg-green-50 text-green-700 border-green-200',
  Suspended: 'bg-red-50 text-red-700 border-red-200',
}

export default function RoleManagement() {
  const { token } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('All')
  const [users, setUsers] = useState([])
  const [roleSummary, setRoleSummary] = useState({ ADMIN: 0, TECHNICIAN: 0, STUDENT: 0 })
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)

  const roles = useMemo(
    () => roleTemplates.map((role) => ({ ...role, count: roleSummary[normalizeRole(role.name)] || 0 })),
    [roleSummary]
  )

  const fetchUsers = async () => {
    const res = await apiFetch('/api/admin/users', { method: 'GET' }, token)
    if (!res.ok) {
      const err = await res.text()
      throw new Error(err || 'Failed to load users')
    }
    const data = await res.json()
    return (data || []).map((u) => ({
      id: u.id,
      name: u.fullName || 'Unknown',
      email: u.studentEmail || '',
      role: toRoleLabel(u.role),
      authProvider: 'Local',
      status: toStatusLabel(u.accountStatus),
      lastLogin: '-',
    }))
  }

  const fetchRoleSummary = async () => {
    const res = await apiFetch('/api/admin/roles/summary', { method: 'GET' }, token)
    if (!res.ok) {
      const err = await res.text()
      throw new Error(err || 'Failed to load role summary')
    }
    const data = await res.json()
    setRoleSummary(data || { ADMIN: 0, TECHNICIAN: 0, STUDENT: 0 })
  }

  const loadData = async () => {
    try {
      setLoading(true)
      const loadedUsers = await fetchUsers()
      setUsers(loadedUsers)
      await fetchRoleSummary()
    } catch (err) {
      toast.error(`Failed to load role data: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadData()
    }
  }, [token])

  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    const matchSearch =
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    const matchRole = filterRole === 'All' || u.role === filterRole
    return matchSearch && matchRole
  })

  const toggleUserStatus = async (id) => {
    const user = users.find((u) => u.id === id)
    if (!user) return

    const newStatus = user.status === 'Active' ? 'SUSPENDED' : 'ACTIVE'

    try {
      const res = await apiFetch(
        `/api/admin/users/${id}/account-status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus }),
        },
        token
      )

      if (!res.ok) {
        const err = await res.text()
        throw new Error(err || 'Failed to update status')
      }

      setUsers((prev) => prev.map((u) => (
        u.id === id ? { ...u, status: newStatus === 'ACTIVE' ? 'Active' : 'Suspended' } : u
      )))
      if (selectedUser?.id === id) {
        setSelectedUser((prev) => ({ ...prev, status: newStatus === 'ACTIVE' ? 'Active' : 'Suspended' }))
      }
      toast.success('User status updated')
      fetchRoleSummary()
    } catch (err) {
      toast.error(`Failed to update status: ${err.message}`)
    }
  }

  const updateUserRole = async (id, newRole) => {
    try {
      const res = await apiFetch(
        `/api/admin/users/${id}/role`,
        {
          method: 'PATCH',
          body: JSON.stringify({ role: newRole.toUpperCase() }),
        },
        token
      )

      if (!res.ok) {
        const err = await res.text()
        throw new Error(err || 'Failed to update role')
      }

      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)))
      if (selectedUser?.id === id) setSelectedUser((prev) => ({ ...prev, role: newRole }))
      toast.success('User role updated')
      fetchRoleSummary()
    } catch (err) {
      toast.error(`Failed to update role: ${err.message}`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Role & User Management</h1>
        <p className="text-gray-500 mt-1">Manage user roles, permissions, and authentication providers</p>
      </div>

      {loading && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-sm text-gray-500">
          Loading users and roles...
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 w-fit">
        <button
          onClick={() => { setActiveTab('users'); setSearch(''); setFilterRole('All') }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'roles' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}
        >
          Roles & Permissions ({roles.length})
        </button>
        <button
          onClick={() => setActiveTab('oauth')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'oauth' ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}
        >
          OAuth Providers
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <>
          {/* Search & Filter */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="All">All Roles</option>
              {roles.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </select>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 text-left font-semibold">User</th>
                    <th className="px-5 py-3 text-left font-semibold">Role</th>
                    <th className="px-5 py-3 text-left font-semibold">Auth Provider</th>
                    <th className="px-5 py-3 text-left font-semibold hidden lg:table-cell">Last Login</th>
                    <th className="px-5 py-3 text-left font-semibold">Status</th>
                    <th className="px-5 py-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-gray-400">No users found</td></tr>
                  ) : (
                    filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-xs font-bold text-primary">{u.name.charAt(0)}</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{u.name}</div>
                              <div className="text-xs text-gray-400">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleColor[u.role]}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-3">
                          <span className="text-xs text-gray-600">{authProviderIcon[u.authProvider]} {u.authProvider}</span>
                        </td>
                        <td className="px-5 py-3 hidden lg:table-cell text-xs text-gray-500">{u.lastLogin}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusStyle[u.status]}`}>{u.status}</span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => toggleUserStatus(u.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                u.status === 'Active'
                                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                  : 'bg-green-50 text-green-700 hover:bg-green-100'
                              }`}
                            >
                              {u.status === 'Active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Roles & Permissions Tab */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          {roles.map((role) => (
            <div key={role.name} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${role.color}`}>{role.name}</span>
                    <span className="text-xs text-gray-400">{role.count} user{role.count > 1 ? 's' : ''}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{role.description}</p>
                </div>
                <button className="px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  Edit Role
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {role.permissions.map((p) => (
                  <span key={p} className="text-xs px-2.5 py-1 bg-gray-50 text-gray-700 rounded-lg border border-gray-100">{p}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* OAuth Providers Tab */}
      {activeTab === 'oauth' && (
        <div className="space-y-4">
          {/* Google OAuth */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-2xl">🟢</div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Google OAuth 2.0</h3>
                  <p className="text-xs text-gray-500">Students sign in with @campus.edu Google accounts</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">Active</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Client ID</p>
                <p className="text-sm font-mono text-gray-700 truncate">campus-ops-******.apps.googleusercontent.com</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Allowed Domain</p>
                <p className="text-sm font-medium text-gray-700">@campus.edu</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Users via Google</p>
                <p className="text-sm font-bold text-gray-900">{users.filter((u) => u.authProvider === 'Google OAuth').length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Scopes</p>
                <p className="text-sm text-gray-700">email, profile, openid</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Configure</button>
              <button className="px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Test Connection</button>
            </div>
          </div>

          {/* Microsoft OAuth */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-2xl">🔵</div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Microsoft Azure AD</h3>
                  <p className="text-xs text-gray-500">Faculty & staff sign in with institutional Microsoft accounts</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">Active</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Tenant ID</p>
                <p className="text-sm font-mono text-gray-700 truncate">a1b2c3d4-****-****-****-************</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Allowed Domain</p>
                <p className="text-sm font-medium text-gray-700">@campus.edu</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Users via Microsoft</p>
                <p className="text-sm font-bold text-gray-900">{users.filter((u) => u.authProvider === 'Microsoft OAuth').length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Scopes</p>
                <p className="text-sm text-gray-700">User.Read, email, profile</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Configure</button>
              <button className="px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Test Connection</button>
            </div>
          </div>

          {/* Local Auth */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-2xl">🔑</div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Local Authentication</h3>
                  <p className="text-xs text-gray-500">Email & password login for admins and technicians</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">Active</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Users via Local</p>
                <p className="text-sm font-bold text-gray-900">{users.filter((u) => u.authProvider === 'Local').length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Password Policy</p>
                <p className="text-sm text-gray-700">Min 8 chars, 1 uppercase, 1 number</p>
              </div>
            </div>
            <div className="mt-3">
              <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Configure Policy</button>
            </div>
          </div>
        </div>
      )}

      {/* User Edit Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900">Edit User</h2>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">{selectedUser.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-900">{selectedUser.name}</p>
                  <p className="text-sm text-gray-500">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Auth Provider</p>
                  <p className="text-sm font-medium text-gray-700">{authProviderIcon[selectedUser.authProvider]} {selectedUser.authProvider}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Status</p>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusStyle[selectedUser.status]}`}>{selectedUser.status}</span>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400">Last Login</p>
                  <p className="text-sm font-medium text-gray-700">{selectedUser.lastLogin}</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Assign Role</label>
                <select
                  value={selectedUser.role}
                  onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                  className="w-full mt-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  {roles.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => { toggleUserStatus(selectedUser.id); setSelectedUser(null) }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedUser.status === 'Active'
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {selectedUser.status === 'Active' ? 'Suspend User' : 'Activate User'}
                </button>
                <button onClick={() => setSelectedUser(null)} className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
