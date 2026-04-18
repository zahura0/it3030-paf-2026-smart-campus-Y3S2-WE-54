import { useState } from 'react'
import toast from 'react-hot-toast';
import sha256 from 'js-sha256';
import { Link } from 'react-router-dom'

function InputField({ label, icon, name, type = 'text', placeholder, value, onChange, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-primary/60 mb-2 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {icon}
        </div>
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="input-focus w-full pl-12 pr-4 py-3.5 bg-light-input border border-light-border rounded-2xl text-primary placeholder-primary/30 focus:outline-none transition-all duration-300 text-sm"
          required
        />
        {children}
      </div>
    </div>
  )
}

export default function SignUp() {
  const [form, setForm] = useState({ fullName: '', studentEmail: '', studentId: '', contactNumber: '', faculty: '', programme: '', password: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState(false)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [idImage, setIdImage] = useState(null)
  const [idPreview, setIdPreview] = useState(null)

  const faculties = [
    'Faculty of Computing',
    'Faculty of Business',
    'Faculty of Engineering',
  ]

  const programmesByFaculty = {
    'Faculty of Computing': [
      'BSc (Hons) in Information Technology',
      'BSc (Hons) in Computer Science',
      'BSc (Hons) in Software Engineering',
      'BSc (Hons) in Data Science',
      'BSc (Hons) in Cyber Security',
      'BSc (Hons) in Computer Systems & Network Engineering',
    ],
    'Faculty of Business': [
      'BSc (Hons) in Business Management',
      'BSc (Hons) in Hotel Management',
    ],
    'Faculty of Engineering': [
      'BSc (Hons) in Computer Science & Engineering',
      'BSc (Hons) in Architecture',
    ],
  }

  const programmes = form.faculty ? programmesByFaculty[form.faculty] || [] : []

  const facultyPrefix = {
    'Faculty of Computing': 'IT',
    'Faculty of Business': 'BM',
    'Faculty of Engineering': 'EN',
  }

  const idPrefix = facultyPrefix[form.faculty] || ''

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'faculty') {
      setForm({ ...form, faculty: value, programme: '', studentId: '' })
    } else if (name === 'studentId') {
      const digits = value.replace(/\D/g, '').slice(0, 8)
      setForm({ ...form, studentId: digits })
    } else if (name === 'contactNumber') {
      const digits = value.replace(/\D/g, '').slice(0, 9)
      setForm({ ...form, contactNumber: digits })
    } else if (name === 'fullName') {
      const letters = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50)
      setForm({ ...form, fullName: letters })
    } else if (name === 'studentEmail') {
      setForm({ ...form, studentEmail: value.slice(0, 50) })
    } else if (name === 'password' || name === 'confirmPassword') {
      setForm({ ...form, [name]: value.slice(0, 30) })
    } else {
      setForm({ ...form, [name]: value })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step === 1) {
      if (form.password !== form.confirmPassword) {
        toast.error('Passwords do not match', { style: { background: '#fff', color: '#ef4444', fontWeight: 600 } });
        return;
      }
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setStep(2);
      }, 1000);
    } else if (step === 2) {
      if (!idImage) {
        toast.error('Please upload your Student ID image.', { style: { background: '#fff', color: '#ef4444', fontWeight: 600 } });
        return;
      }
      setLoading(true);
      try {
        // Prepare FormData
        const userPayload = { ...form };
        delete userPayload.confirmPassword;
        // Add prefix to studentId
        userPayload.studentId = (facultyPrefix[form.faculty] || '') + form.studentId;
        // Hash the password before sending
        userPayload.password = sha256(userPayload.password);
        const formData = new FormData();
        formData.append('user', new Blob([JSON.stringify(userPayload)], { type: 'application/json' }));
        formData.append('idCardImage', idImage);

        const res = await fetch('http://localhost:8080/api/auth/signup', {
          method: 'POST',
          body: formData
        });
        if (res.ok) {
          toast.success('Signup successful! Your account is pending approval.', { style: { background: '#fff', color: '#22c55e', fontWeight: 600 } });
          setStep(3);
        } else {
          const err = await res.text();
          toast.error('Signup failed: ' + err, { style: { background: '#fff', color: '#ef4444', fontWeight: 600 } });
        }
      } catch (err) {
        toast.error('Signup error: ' + err, { style: { background: '#fff', color: '#ef4444', fontWeight: 600 } });
      } finally {
        setLoading(false);
      }
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      setIdImage(file)
      setIdPreview(URL.createObjectURL(file))
    }
  }

  const strength = (() => {
    const p = form.password
    if (!p) return null
    if (p.length < 6) return { w: '25%', c: 'bg-red-500', t: 'Weak' }
    if (p.length < 10) return { w: '50%', c: 'bg-yellow-500', t: 'Fair' }
    if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(p)) return { w: '100%', c: 'bg-primary', t: 'Strong' }
    return { w: '75%', c: 'bg-green-400', t: 'Good' }
  })()

  const iconClass = "w-5 h-5 text-primary/30"

  return (
    <>
      <div className="min-h-screen bg-light-bg flex items-center justify-center px-4 relative overflow-hidden font-sans">
      {/* Background grid */}
      <div className="fixed inset-0 animate-grid-fade pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(0,0,123,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,123,0.08) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }} />

      {/* Glowing blobs */}
      <div className="fixed top-[-10%] right-[-8%] w-175 h-175 rounded-full bg-accent-orange opacity-[0.22] blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-12%] left-[-8%] w-137.5 h-137.5 rounded-full bg-primary opacity-[0.18] blur-[100px] pointer-events-none" />
      <div className="fixed top-[45%] right-[55%] w-100 h-100 rounded-full bg-accent-gold opacity-[0.22] blur-[80px] pointer-events-none" />

      <div className="w-full max-w-225 relative z-10 py-10">
        {/* Brand */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-primary tracking-tight leading-none">
            Campus<span className="text-accent-orange">OPS</span>
          </h1>
          <p className="text-primary/40 mt-3 text-sm tracking-wide uppercase">Smart Campus Management</p>
        </div>

        {/* SignUp Card */}
        <div className="card-glass rounded-3xl p-8 sm:p-10 relative overflow-hidden">
          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl">
              <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              <p className="mt-4 text-sm font-semibold text-primary/60">Processing...</p>
            </div>
          )}

          {/* Step indicator */}
          <div className="flex items-center gap-3 mb-6">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors duration-500 ${step >= 1 ? 'bg-primary text-white' : 'bg-light-input text-primary/40 border border-light-border'}`}>{step > 1 ? '✓' : '1'}</div>
            <div className={`flex-1 h-0.5 ${step >= 2 ? 'bg-primary' : 'bg-light-border'} transition-colors duration-500`} />
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors duration-500 ${step >= 2 ? 'bg-primary text-white' : 'bg-light-input text-primary/40 border border-light-border'}`}>{step > 2 ? '✓' : '2'}</div>
            <div className={`flex-1 h-0.5 ${step >= 3 ? 'bg-green-500' : 'bg-light-border'} transition-colors duration-500`} />
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors duration-500 ${step >= 3 ? 'bg-green-500 text-white' : 'bg-light-input text-primary/40 border border-light-border'}`}>{step >= 3 ? '✓' : '3'}</div>
          </div>
          {step < 3 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-primary">{step === 1 ? 'Create account' : 'Upload Student ID'}</h2>
            <p className="text-primary/50 text-sm mt-1.5">{step === 1 ? 'Join the smart campus network' : 'Upload the front of your student ID card'}</p>
          </div>
          )}

          {step < 3 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 ? (
              <>
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Full Name" name="fullName" placeholder="John Doe" value={form.fullName} onChange={handleChange}
                icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>}
              />

              <InputField label="Student Email" name="studentEmail" type="email" placeholder="you@campus.edu" value={form.studentEmail} onChange={handleChange}
                icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>}
              />
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Faculty select */}
              <div>
                <label className="block text-xs font-semibold text-primary/60 mb-2 uppercase tracking-wider">Faculty</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" /></svg>
                  </div>
                  <select
                    name="faculty"
                    value={form.faculty}
                    onChange={handleChange}
                    className="input-focus w-full pl-12 pr-4 py-3.5 bg-light-input border border-light-border rounded-2xl text-primary focus:outline-none transition-all duration-300 text-sm appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled>Select your faculty</option>
                    {faculties.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
                  </div>
                </div>
              </div>

              {/* Programme select */}
              <div>
                <label className="block text-xs font-semibold text-primary/60 mb-2 uppercase tracking-wider">Programme</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" /></svg>
                  </div>
                  <select
                    name="programme"
                    value={form.programme}
                    onChange={handleChange}
                    className="input-focus w-full pl-12 pr-4 py-3.5 bg-light-input border border-light-border rounded-2xl text-primary focus:outline-none transition-all duration-300 text-sm appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled>Select your programme</option>
                    {programmes.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Student ID with auto prefix */}
              <div>
                <label className="block text-xs font-semibold text-primary/60 mb-2 uppercase tracking-wider">Student ID Number</label>
                <div className="relative flex">
                  {idPrefix && (
                    <span className="inline-flex items-center px-4 bg-primary/5 border border-light-border border-r-0 rounded-l-2xl text-primary font-bold text-sm tracking-wide">
                      {idPrefix}
                    </span>
                  )}
                  <div className="relative flex-1">
                    <div className={`absolute inset-y-0 left-0 ${idPrefix ? 'pl-3' : 'pl-4'} flex items-center pointer-events-none`}>
                      <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15A2.25 2.25 0 0 0 2.25 6.75v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" /></svg>
                    </div>
                    <input
                      type="text"
                      name="studentId"
                      value={form.studentId}
                      onChange={handleChange}
                      placeholder={idPrefix ? '12345678' : 'Select faculty first'}
                      disabled={!idPrefix}
                      maxLength={8}
                      className={`input-focus w-full ${idPrefix ? 'pl-10' : 'pl-12'} pr-4 py-3.5 bg-light-input border border-light-border ${idPrefix ? 'rounded-r-2xl rounded-l-none' : 'rounded-2xl'} text-primary placeholder-primary/30 focus:outline-none transition-all duration-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                      required
                    />
                  </div>
                </div>
                {idPrefix && form.studentId && (
                  <p className="text-[11px] text-primary/40 mt-1.5 pl-1">Full ID: {idPrefix}{form.studentId}</p>
                )}
              </div>

              <InputField label="Contact Number" name="contactNumber" type="tel" placeholder="07X XXXX XXX" value={form.contactNumber} onChange={handleChange}
                icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>}
              />
            </div>

            {/* Row 4 - Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-primary/60 mb-2 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>
                  </div>
                  <input
                    type={showPw ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    className="input-focus w-full pl-12 pr-12 py-3.5 bg-light-input border border-light-border rounded-2xl text-primary placeholder-primary/30 focus:outline-none transition-all duration-300 text-sm"
                    required
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-primary/30 hover:text-accent-orange/70 transition-colors duration-200">
                    {showPw ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                    )}
                  </button>
                </div>
                {strength && (
                  <div className="mt-2.5 px-1">
                    <div className="h-1 w-full bg-primary/5 rounded-full overflow-hidden">
                      <div className={`h-full ${strength.c} rounded-full transition-all duration-500`} style={{ width: strength.w }} />
                    </div>
                    <p className="text-[11px] text-primary/40 mt-1.5">{strength.t}</p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <InputField label="Confirm Password" name="confirmPassword" type="password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={handleChange}
                  icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>}
                />
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1 pl-1">Passwords do not match</p>
                )}
              </div>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer pt-2 group">
              <input type="checkbox" className="w-4 h-4 mt-0.5 rounded-md border-light-border bg-light-input" required />
              <span className="text-sm text-primary/40 group-hover:text-primary/60 transition-colors leading-relaxed">
                I agree to the{' '}
                <button type="button" className="text-accent-orange/70 hover:text-accent-orange transition-colors">Terms</button>
                {' '}and{' '}
                <button type="button" className="text-accent-orange/70 hover:text-accent-orange transition-colors">Privacy Policy</button>
              </span>
            </label>
              </>
            ) : (
              <>
                {/* Step 2 - Student ID Upload */}
                <div className="flex flex-col items-center">
                  <label
                    htmlFor="idUpload"
                    className={`w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
                      idPreview
                        ? 'border-primary/30 bg-primary/5'
                        : 'border-light-border hover:border-accent-orange/40 bg-light-input'
                    }`}
                  >
                    {idPreview ? (
                      <div className="relative w-full flex justify-center">
                        <div style={{ width: '320px', height: '400px', maxWidth: '100%', position: 'relative', borderRadius: '0.75rem', overflow: 'hidden', boxShadow: '0 4px 24px 0 rgba(0,0,0,0.08)' }}>
                          <img
                            src={idPreview}
                            alt="Student ID preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); setIdImage(null); setIdPreview(null) }}
                          className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold hover:bg-red-600 transition-colors shadow-md"
                        >
                          &times;
                        </button>
                      </div>
                    ) : (
                      <>
                        <svg className="w-12 h-12 text-primary/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21zM10.5 9.375a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0z" />
                        </svg>
                        <p className="text-sm font-semibold text-primary/50">Click to upload Student ID (Front)</p>
                        <p className="text-xs text-primary/30 mt-1">JPG, JPEG, PNG only &bull; Max 5MB</p>
                      </>
                    )}
                    <input
                      id="idUpload"
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Back button */}
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full py-3 px-4 rounded-2xl border border-light-border text-primary/60 text-sm font-semibold hover:border-primary/20 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
                  Back
                </button>
              </>
            )}

            {/* Submit */}
            {step < 3 && (
              <button type="submit" className="btn-primary w-full py-3.5 px-4 bg-primary text-white font-bold rounded-2xl text-sm tracking-wide relative z-10 mt-2 flex items-center justify-center gap-2">
                {step === 1 ? (
                  <>
                    Next Step
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            )}
          </form>
          )}

          {/* Step 3 - Pending Approval */}
          {step === 3 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-primary mb-2">Account Request Submitted!</h3>
              <p className="text-primary/50 text-sm leading-relaxed max-w-md">
                Your registration has been received successfully. Please wait while an admin reviews and approves your account. You will be notified once your account is activated.
              </p>
              <div className="mt-6 px-5 py-3 rounded-2xl bg-green-50 border border-green-200">
                <p className="text-green-700 text-sm font-medium flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                  Status: Pending Review
                </p>
              </div>
              <Link to="/login" className="mt-8 btn-primary py-3 px-8 bg-primary text-white font-bold rounded-2xl text-sm tracking-wide inline-flex items-center gap-2">
                Go to Login
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
              </Link>
            </div>
          )}

          {step < 3 && (
            <>
              {/* Divider */}
              <div className="flex items-center gap-4 my-7">
                <div className="flex-1 h-px bg-linear-to-r from-transparent via-primary/10 to-transparent" />
                <span className="text-[11px] text-primary/30 uppercase tracking-[0.15em] font-medium">or sign up with</span>
                <div className="flex-1 h-px bg-linear-to-r from-transparent via-primary/10 to-transparent" />
              </div>

              {/* Social */}
              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl border border-light-border text-primary/60 text-sm font-medium hover:border-primary/20 transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </button>
                <button className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl border border-light-border text-primary/60 text-sm font-medium hover:border-primary/20 transition-colors">
                  <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                  GitHub
                </button>
              </div>
            </>
          )}
        </div>

        {/* Login Link */}
        {step < 3 && (
          <p className="text-center mt-8 text-sm text-primary/40">
            Already have an account?{' '}
            <Link to="/login" className="text-accent-orange hover:text-accent-orange/80 font-semibold transition-colors duration-200">Sign in</Link>
          </p>
        )}

        {/* Footer */}
        <div className="mt-10 text-center">
          <p className="text-[11px] text-primary/25 font-mono tracking-wider">
            <span className="text-accent-orange/40">&#9679;</span> campus-ops v2.0 &mdash; encrypted &amp; secure
          </p>
        </div>
      </div>
      </div>
      </>
    );
  }
