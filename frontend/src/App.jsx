import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Home from './pages/Home'
import Resources from './pages/Resources'
import ReservationForm from './pages/ReservationForm'
import MyReservations from './pages/MyReservations'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import ManageResources from './pages/admin/ManageResources'
import StudentApplications from './pages/admin/StudentApplications'
import IncidentTickets from './pages/admin/IncidentTickets'
import BookingManagement from './pages/admin/BookingManagement'
import ResourceReservations from './pages/admin/ResourceReservations'
import Notifications from './pages/admin/Notifications'
import RoleManagement from './pages/admin/RoleManagement'
import AppSettings from './pages/admin/AppSettings'
import UserProfile from './pages/UserProfile'
import TechnicianLayout from './layouts/TechnicianLayout'
import TechnicianDashboard from './pages/technician/TechnicianDashboard'
import MyAssignedTickets from './pages/technician/MyAssignedTickets'
import TechnicianSchedule from './pages/technician/TechnicianSchedule'

function App() {
  return (
    <Routes>
      {/* Main layout with header & footer */}
      <Route element={<MainLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/home" element={<Home />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/reserve" element={<ReservationForm />} />
        <Route path="/reservations" element={<MyReservations />} />
        <Route path="/profile" element={<UserProfile />} />
      </Route>

      {/* Admin layout with sidebar */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="resources" element={<ManageResources />} />
        <Route path="bookings" element={<BookingManagement />} />
        <Route path="reservations" element={<ResourceReservations />} />
        <Route path="applications" element={<StudentApplications />} />
        <Route path="incidents" element={<IncidentTickets />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="roles" element={<RoleManagement />} />
        <Route path="settings" element={<AppSettings />} />
      </Route>

      {/* Technician layout */}
      <Route path="/technician" element={<TechnicianLayout />}>
        <Route index element={<TechnicianDashboard />} />
        <Route path="tickets" element={<MyAssignedTickets />} />
        <Route path="schedule" element={<TechnicianSchedule />} />
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  )
}

export default App
