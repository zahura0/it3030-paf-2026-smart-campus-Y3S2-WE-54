import { useState } from 'react'

export default function AppSettings() {
  const [settings, setSettings] = useState({
    siteName: 'CampusOPS',
    contactEmail: 'admin@campus.edu',
    maxBookingDays: '7',
    autoApprove: false,
    maintenanceMode: false,
    emailNotifications: true,
    maxFileSize: '5',
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings({ ...settings, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSave = () => {
    console.log('Settings saved:', settings)
  }

  const ToggleSwitch = ({ name, label, description }) => (
    <div className="flex items-center justify-between py-4">
      <div>
        <p className="text-sm font-semibold text-primary">{label}</p>
        <p className="text-xs text-primary/40 mt-0.5">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          name={name}
          checked={settings[name]}
          onChange={handleChange}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-primary/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:border-light-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
      </label>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-primary">Application Settings</h1>
        <p className="text-sm text-primary/50 mt-1">Configure system preferences and options</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General settings */}
        <div className="bg-white rounded-2xl border border-light-border p-6">
          <h2 className="text-base font-bold text-primary mb-5 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
            General
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-primary/50 mb-1.5 uppercase tracking-wider">Site Name</label>
              <input
                type="text"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-primary/50 mb-1.5 uppercase tracking-wider">Contact Email</label>
              <input
                type="email"
                name="contactEmail"
                value={settings.contactEmail}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-primary/50 mb-1.5 uppercase tracking-wider">Max Booking Days</label>
              <input
                type="number"
                name="maxBookingDays"
                value={settings.maxBookingDays}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-primary/50 mb-1.5 uppercase tracking-wider">Max Upload Size (MB)</label>
              <input
                type="number"
                name="maxFileSize"
                value={settings.maxFileSize}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-light-input border border-light-border rounded-xl text-sm text-primary focus:outline-none focus:border-primary/30 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="bg-white rounded-2xl border border-light-border p-6">
          <h2 className="text-base font-bold text-primary mb-3 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
            Preferences
          </h2>
          <div className="divide-y divide-light-border">
            <ToggleSwitch name="autoApprove" label="Auto-Approve Accounts" description="Automatically approve new student registrations" />
            <ToggleSwitch name="emailNotifications" label="Email Notifications" description="Send email alerts for new requests and updates" />
            <ToggleSwitch name="maintenanceMode" label="Maintenance Mode" description="Take the application offline for maintenance" />
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
          Save Changes
        </button>
      </div>
    </div>
  )
}
