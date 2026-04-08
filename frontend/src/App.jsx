import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Home from './pages/Home'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import ManageResources from './pages/admin/ManageResources'
import StudentApplications from './pages/admin/StudentApplications'
import AppSettings from './pages/admin/AppSettings'

function App() {
  return (
    <Routes>
      {/* Main layout with header & footer */}
      <Route element={<MainLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/home" element={<Home />} />
      </Route>

      {/* Admin layout with sidebar */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="resources" element={<ManageResources />} />
        <Route path="applications" element={<StudentApplications />} />
        <Route path="settings" element={<AppSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  )
}

export default App
