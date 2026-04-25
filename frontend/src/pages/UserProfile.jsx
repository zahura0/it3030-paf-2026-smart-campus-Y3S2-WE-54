import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api.js';

function mapBookingStatus(status) {
  const normalized = (status || '').toUpperCase();
  if (normalized === 'APPROVED') return 'Approved';
  if (normalized === 'PENDING') return 'Pending';
  if (normalized === 'CONFLICT') return 'Conflict';
  if (normalized === 'COMPLETED') return 'Completed';
  if (normalized === 'CANCELLED') return 'Cancelled';
  return 'Pending';
}

function formatTime(value) {
  if (!value) return '--:--';
  return String(value).slice(0, 5);
}

function formatDateTimeLocal(date, time) {
  if (!date) return '';
  return `${date}T${formatTime(time)}`;
}

const initialIncidentForm = {
  incidentOccurredAt: '',
  description: '',
  attachment: null,
}

export default function UserProfile() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [showIdCard, setShowIdCard] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [reservationRows, setReservationRows] = useState([]);
  const [isLoadingReservations, setIsLoadingReservations] = useState(false);
  const [incidentRows, setIncidentRows] = useState([]);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [incidentForm, setIncidentForm] = useState(initialIncidentForm);
  const [isSubmittingIncident, setIsSubmittingIncident] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState({
    bookingUpdates: true,
    incidentStatus: true,
    announcementEmails: false,
    weeklySummary: false,
  });
  const [securityPrefs, setSecurityPrefs] = useState({
    loginAlerts: true,
    twoFactor: false,
  });

  const toggleNotificationPref = (key) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSecurityPref = (key) => {
    setSecurityPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    if (!showIdCard && !showSignOutConfirm && !showIncidentModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showIdCard, showIncidentModal, showSignOutConfirm]);

  useEffect(() => {
    if (!token) {
      setReservationRows([]);
      return;
    }

    const loadMyBookings = async () => {
      try {
        setIsLoadingReservations(true);
        const res = await apiFetch('/api/bookings/my', { method: 'GET' }, token);
        if (!res.ok) {
          throw new Error(await res.text());
        }

        const data = await res.json();
        const mapped = (Array.isArray(data) ? data : []).map((booking) => ({
          bookingId: booking.id,
          id: booking.bookingCode || `BK-${booking.id}`,
          title: booking.resourceName || booking.resourceCode || 'Resource',
          resourceCode: booking.resourceCode || '-',
          reservationDate: booking.date || '-',
          startTime: booking.startTime || '',
          endTime: booking.endTime || '',
          returnDate: booking.date || '-',
          status: mapBookingStatus(booking.status),
          timeRange: `${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}`,
        }));

        setReservationRows(mapped);
      } catch {
        setReservationRows([]);
      } finally {
        setIsLoadingReservations(false);
      }
    };

    loadMyBookings();
  }, [token]);

  useEffect(() => {
    if (!token) {
      setIncidentRows([]);
      return;
    }

    const loadMyIncidents = async () => {
      try {
        const res = await apiFetch('/api/incidents/my', { method: 'GET' }, token);
        if (!res.ok) {
          throw new Error(await res.text());
        }

        const data = await res.json();
        setIncidentRows(Array.isArray(data) ? data : []);
      } catch {
        setIncidentRows([]);
      }
    };

    loadMyIncidents();
  }, [token]);

  if (!user) {
    navigate('/login');
    return null;
  }

  const initials = (user.fullName || user.name || user.studentEmail || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const fields = [
    { label: 'Full Name', value: user.fullName || user.name, icon: 'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z' },
    { label: 'Student Email', value: user.studentEmail, icon: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75' },
    { label: 'Student ID', value: user.studentId, icon: 'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z' },
    { label: 'Faculty', value: user.faculty, icon: 'M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 10.741-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5' },
    { label: 'Programme', value: user.programme, icon: 'M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25' },
    { label: 'Contact Number', value: user.contactNumber, icon: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z' },
  ];

  const reservationStatusColor = {
    Approved: 'bg-green-50 text-green-700 border-green-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Conflict: 'bg-red-50 text-red-700 border-red-200',
    Completed: 'bg-blue-50 text-blue-700 border-blue-200',
    Cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
  };

  const reportedBookingIds = new Set(incidentRows.map((incident) => incident.bookingId));

  const openIncidentModal = (reservation) => {
    setSelectedReservation(reservation);
    setIncidentForm({
      incidentOccurredAt: formatDateTimeLocal(reservation.reservationDate, reservation.startTime),
      description: '',
      attachment: null,
    });
    setShowIncidentModal(true);
  };

  const closeIncidentModal = () => {
    if (isSubmittingIncident) return;
    setShowIncidentModal(false);
    setSelectedReservation(null);
    setIncidentForm(initialIncidentForm);
  };

  const submitIncidentReport = async () => {
    if (!selectedReservation) return;

    if (!incidentForm.incidentOccurredAt || !incidentForm.description.trim()) {
      toast.error('Please fill in the incident time and description.');
      return;
    }

    const formData = new FormData();
    formData.append(
      'incident',
      new Blob(
        [
          JSON.stringify({
            bookingId: selectedReservation.bookingId,
            incidentOccurredAt: incidentForm.incidentOccurredAt,
            description: incidentForm.description.trim(),
          }),
        ],
        { type: 'application/json' }
      )
    );

    if (incidentForm.attachment) {
      formData.append('attachment', incidentForm.attachment);
    }

    try {
      setIsSubmittingIncident(true);
      const res = await apiFetch(
        '/api/incidents',
        {
          method: 'POST',
          body: formData,
        },
        token,
      );

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const created = await res.json();
      setIncidentRows((prev) => [created, ...prev]);
      toast.success('Incident report submitted successfully.');
      closeIncidentModal();
    } catch (err) {
      toast.error(`Failed to submit incident report: ${err.message}`);
      setIsSubmittingIncident(false);
      return;
    }

    setIsSubmittingIncident(false);
  };

  return (
    <div className="min-h-screen bg-light-bg py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Back nav */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-primary/50 hover:text-primary transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6">
          <aside className="bg-white rounded-2xl border border-light-border shadow-sm p-3 h-fit lg:sticky lg:top-22">
            <p className="px-3 pt-1 pb-2 text-xs font-semibold text-primary/40 uppercase tracking-wider">Profile Menu</p>
            <div className="space-y-1">
              <button
                onClick={() => setActiveSection('profile')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeSection === 'profile'
                    ? 'bg-primary text-white'
                    : 'text-primary/70 hover:bg-primary/6'
                }`}
              >
                Profile Overview
              </button>
              <button
                onClick={() => setActiveSection('notifications')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeSection === 'notifications'
                    ? 'bg-primary text-white'
                    : 'text-primary/70 hover:bg-primary/6'
                }`}
              >
                Notification Preferences
              </button>
              <button
                onClick={() => setActiveSection('security')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeSection === 'security'
                    ? 'bg-primary text-white'
                    : 'text-primary/70 hover:bg-primary/6'
                }`}
              >
                Security
              </button>
              <button
                onClick={() => setActiveSection('reservations')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeSection === 'reservations'
                    ? 'bg-primary text-white'
                    : 'text-primary/70 hover:bg-primary/6'
                }`}
              >
                My Reservations
              </button>
            </div>
          </aside>

          <div className="space-y-6">
            {activeSection === 'profile' && (
              <>
                {/* Profile hero card */}
                <div className="bg-white rounded-2xl overflow-hidden border border-light-border shadow-sm">

                  {/* Avatar + info */}
                  <div className="px-6 py-6">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg shrink-0">
                        {initials}
                      </div>
                      <div className="sm:pb-1 flex-1 min-w-0">
                        <h1 className="text-2xl font-bold text-primary leading-tight truncate">{user.fullName || user.name}</h1>
                        <p className="text-base text-primary/55 truncate mt-0.5">{user.studentEmail}</p>
                      </div>
                      <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold border border-green-200 whitespace-nowrap">
                        Active Student
                      </span>
                    </div>
                  </div>
                </div>

                {/* Details grid */}
                <div className="card-glass rounded-2xl p-6">
                  <h2 className="text-base font-bold text-primary mb-5 flex items-center gap-2">
                    <svg className="w-4.5 h-4.5 text-accent-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" /></svg>
                    Account Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {fields.map(({ label, value, icon }) => (
                      <div key={label} className="flex items-start gap-3 p-4 bg-light-bg rounded-xl border border-primary/5">
                        <span className="w-8 h-8 rounded-lg bg-primary/8 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4 text-primary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}><path strokeLinecap="round" strokeLinejoin="round" d={icon} /></svg>
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-primary/40 mb-0.5">{label}</div>
                          <div className="text-sm font-semibold text-primary truncate">{value || <span className="text-primary/25 font-normal italic">Not provided</span>}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ID Card section */}
                {user.idCardUrl && (
                  <div className="card-glass rounded-2xl p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-accent-orange/10 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-accent-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" /></svg>
                      </span>
                      <div>
                        <div className="text-sm font-bold text-primary">Student ID Card</div>
                        <div className="text-xs text-primary/40">Uploaded during registration</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowIdCard(true)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.641 0-8.573-3.007-9.964-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                      View ID Card
                    </button>
                  </div>
                )}

                {/* Danger zone */}
                <div className="card-glass rounded-2xl p-6 border border-red-100">
                  <h2 className="text-base font-bold text-red-500 mb-4">Sign Out</h2>
                  <p className="text-sm text-primary/50 mb-4">You will be signed out of your account and returned to the login page.</p>
                  <button
                    onClick={() => setShowSignOutConfirm(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-100 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" /></svg>
                    Sign Out
                  </button>
                </div>
              </>
            )}

            {activeSection === 'notifications' && (
              <div className="card-glass rounded-2xl p-6">
                <h2 className="text-xl font-bold text-primary">Notification Preferences</h2>
                <p className="text-sm text-primary/50 mt-1">Choose which updates you want to receive.</p>
                <div className="mt-5 space-y-3">
                  {[
                    { key: 'bookingUpdates', label: 'Booking confirmations and updates' },
                    { key: 'incidentStatus', label: 'Incident ticket status changes' },
                    { key: 'announcementEmails', label: 'Campus announcements by email' },
                    { key: 'weeklySummary', label: 'Weekly activity summary' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between gap-3 p-4 rounded-xl border border-light-border bg-white">
                      <span className="text-sm font-medium text-primary">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={notificationPrefs[item.key]}
                        onChange={() => toggleNotificationPref(item.key)}
                        className="w-4 h-4"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="space-y-6">
                <div className="card-glass rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-primary">Security</h2>
                  <p className="text-sm text-primary/50 mt-1">Manage your account protection settings.</p>
                  <div className="mt-5 space-y-3">
                    {[
                      { key: 'loginAlerts', label: 'Send alert for new login' },
                      { key: 'twoFactor', label: 'Enable two-factor authentication' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between gap-3 p-4 rounded-xl border border-light-border bg-white">
                        <span className="text-sm font-medium text-primary">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={securityPrefs[item.key]}
                          onChange={() => toggleSecurityPref(item.key)}
                          className="w-4 h-4"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="card-glass rounded-2xl p-6">
                  <h3 className="text-base font-bold text-primary">Password</h3>
                  <p className="text-sm text-primary/50 mt-1">Update your password regularly to keep your account secure.</p>
                  <button className="mt-4 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                    Change Password
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'reservations' && (
              <div className="card-glass rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-primary">My Reservations</h2>
                    <p className="text-sm text-primary/50 mt-1">Your reserved resources and expected return dates.</p>
                  </div>
                  <button
                    onClick={() => navigate('/reservations')}
                    className="px-4 py-2 rounded-xl border border-primary/15 text-primary text-sm font-semibold hover:bg-primary/5 transition-colors"
                  >
                    Open Calendar View
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-light-border bg-white">
                  <table className="w-full min-w-160">
                    <thead>
                      <tr className="bg-light-input/70 border-b border-light-border">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Reservation ID</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Title</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Time</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-primary/45 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-border">
                      {isLoadingReservations && (
                        <tr>
                          <td colSpan={6} className="px-4 py-5 text-sm text-primary/50">Loading your reservations...</td>
                        </tr>
                      )}
                      {!isLoadingReservations && reservationRows.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-5 text-sm text-primary/50">No reservations found yet.</td>
                        </tr>
                      )}
                      {reservationRows.map((reservation) => (
                        <tr key={reservation.id} className="hover:bg-light-input/40 transition-colors">
                          <td className="px-4 py-3.5 text-sm font-mono text-primary/75">{reservation.id}</td>
                          <td className="px-4 py-3.5 text-sm font-semibold text-primary">{reservation.title}</td>
                          <td className="px-4 py-3.5 text-sm text-primary/70">{reservation.returnDate}</td>
                          <td className="px-4 py-3.5 text-sm text-primary/70">{reservation.timeRange}</td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold ${reservationStatusColor[reservation.status] || reservationStatusColor.Pending}`}>
                              {reservation.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            {reservation.status === 'Approved' ? (
                              reportedBookingIds.has(reservation.bookingId) ? (
                                <span className="inline-flex px-2.5 py-1 rounded-full border border-cyan-200 bg-cyan-50 text-cyan-700 text-xs font-semibold">
                                  Reported
                                </span>
                              ) : (
                                <button
                                  onClick={() => openIncidentModal(reservation)}
                                  className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors"
                                >
                                  Incident Report
                                </button>
                              )
                            ) : (
                              <span className="text-xs text-primary/35">--</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ID Card Modal */}
        {showIdCard && createPortal(
          <div
            className="fixed inset-0 z-300 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xl"
            onClick={() => setShowIdCard(false)}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-primary/8">
                <div className="flex items-center gap-2">
                  <svg className="w-4.5 h-4.5 text-accent-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" /></svg>
                  <span className="font-bold text-primary text-sm">Student ID Card</span>
                </div>
                <button
                  onClick={() => setShowIdCard(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {/* Modal image */}
              <div className="p-5 bg-light-bg flex justify-center">
                <img
                  src={user.idCardUrl}
                  alt="Student ID Card"
                  className="max-h-[72vh] w-full object-contain rounded-xl"
                />
              </div>
              {/* Modal footer */}
              <div className="px-5 py-3.5 border-t border-primary/8 flex justify-end">
                <button
                  onClick={() => setShowIdCard(false)}
                  className="px-5 py-2 rounded-xl bg-primary/8 text-primary text-sm font-semibold hover:bg-primary/15 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

        {showIncidentModal && selectedReservation && createPortal(
          <div
            className="fixed inset-0 z-300 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xl"
            onClick={closeIncidentModal}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-6 pb-4 border-b border-primary/8">
                <h2 className="text-lg font-bold text-primary">Create Incident Report</h2>
                <p className="text-sm text-primary/50 mt-1">The student and reservation details are filled automatically from your approved booking.</p>
              </div>

              <div className="px-6 py-5 space-y-5 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Student Name</span>
                    <input type="text" value={user.fullName || user.name || ''} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Student ID</span>
                    <input type="text" value={user.studentId || ''} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Student Email</span>
                    <input type="text" value={user.studentEmail || ''} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Contact Number</span>
                    <input type="text" value={user.contactNumber || ''} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Reservation Code</span>
                    <input type="text" value={selectedReservation.id} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Resource</span>
                    <input type="text" value={`${selectedReservation.title} (${selectedReservation.resourceCode})`} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Reservation Date</span>
                    <input type="text" value={selectedReservation.returnDate} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-primary">Reservation Time</span>
                    <input type="text" value={selectedReservation.timeRange} readOnly className="w-full px-3 py-2.5 rounded-xl border border-light-border bg-light-input/70 text-sm text-primary/70" />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-primary">Incident Happened At</span>
                  <input
                    type="datetime-local"
                    value={incidentForm.incidentOccurredAt}
                    onChange={(e) => setIncidentForm((prev) => ({ ...prev, incidentOccurredAt: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-primary">Incident Description</span>
                  <textarea
                    rows={5}
                    value={incidentForm.description}
                    onChange={(e) => setIncidentForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what happened, what was damaged, and anything important the team should know."
                    className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm resize-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-primary">Attachment Upload</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setIncidentForm((prev) => ({ ...prev, attachment: e.target.files?.[0] || null }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-light-border text-sm"
                  />
                  <p className="mt-1 text-xs text-primary/45">
                    {incidentForm.attachment ? `Selected file: ${incidentForm.attachment.name}` : 'Optional. Upload a photo or document if it helps explain the issue.'}
                  </p>
                </label>
              </div>

              <div className="px-6 pb-6 flex gap-2">
                <button
                  onClick={closeIncidentModal}
                  disabled={isSubmittingIncident}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-light-border text-primary/70 text-sm font-semibold hover:bg-light-input/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={submitIncidentReport}
                  disabled={isSubmittingIncident}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-60"
                >
                  {isSubmittingIncident ? 'Submitting...' : 'Submit Incident'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

        {showSignOutConfirm && createPortal(
          <div
            className="fixed inset-0 z-300 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xl"
            onClick={() => setShowSignOutConfirm(false)}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-6 pb-4 border-b border-primary/8">
                <h2 className="text-lg font-bold text-primary">Confirm Sign Out</h2>
                <p className="text-sm text-primary/50 mt-1">Are you sure you want to sign out from this account?</p>
              </div>
              <div className="px-6 py-5 flex gap-2">
                <button
                  onClick={() => setShowSignOutConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-light-border text-primary/70 text-sm font-semibold hover:bg-light-input/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowSignOutConfirm(false);
                    navigate('/login');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      </div>
    </div>
  );
}
