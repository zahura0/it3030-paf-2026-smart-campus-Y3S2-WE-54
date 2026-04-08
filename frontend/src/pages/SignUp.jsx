import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function SignUp() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Sign Up:', form)
  }

  const strength = (() => {
    const p = form.password
    if (!p) return null
    if (p.length < 6) return { w: '25%', c: 'bg-red-500', t: 'Weak' }
    if (p.length < 10) return { w: '50%', c: 'bg-yellow-500', t: 'Fair' }
    if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(p)) return { w: '100%', c: 'bg-neon', t: 'Strong' }
    return { w: '75%', c: 'bg-green-400', t: 'Good' }
  })()

  const InputField = ({ label, icon, name, type = 'text', placeholder, children }) => (
    <div>
      <label className="block text-xs font-semibold text-white/50 mb-2 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {icon}
        </div>
        <input
          type={type}
          name={name}
          value={form[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className="input-neon w-full pl-12 pr-4 py-3.5 bg-dark-input border border-dark-border rounded-2xl text-white placeholder-white/20 focus:outline-none transition-all duration-300 text-sm"
          required
        />
        {children}
      </div>
    </div>
  )

  const iconClass = "w-5 h-5 text-white/20"

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 relative overflow-hidden font-sans">
      {/* Background grid */}
      <div className="fixed inset-0 animate-grid-fade pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(57,255,20,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(57,255,20,0.15) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }} />

      {/* Glowing blobs */}
      <div className="fixed top-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full bg-neon/30 blur-[150px] animate-blob-1 pointer-events-none" />
      <div className="fixed bottom-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-neon/20 blur-[130px] animate-blob-2 pointer-events-none" />
      <div className="fixed top-[50%] right-[50%] w-[350px] h-[350px] rounded-full bg-emerald-400/15 blur-[100px] animate-blob-3 pointer-events-none" />

      <div className="w-full max-w-[420px] relative z-10 py-10">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-neon/5 border border-neon/15 mb-5 animate-border-glow">
            <svg className="w-10 h-10 text-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-none">
            Campus<span className="text-neon">OPS</span>
          </h1>
          <p className="text-white/30 mt-3 text-sm tracking-wide uppercase">Smart Campus Management</p>
        </div>

        {/* SignUp Card */}
        <div className="card-glass rounded-3xl p-8 sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Create account</h2>
            <p className="text-white/40 text-sm mt-1.5">Join the smart campus network</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField label="Full Name" name="fullName" placeholder="John Doe"
              icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>}
            />

            <InputField label="Email" name="email" type="email" placeholder="you@campus.edu"
              icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>}
            />

            {/* Password with toggle */}
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-2 uppercase tracking-wider">Password</label>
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
                  className="input-neon w-full pl-12 pr-12 py-3.5 bg-dark-input border border-dark-border rounded-2xl text-white placeholder-white/20 focus:outline-none transition-all duration-300 text-sm"
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/20 hover:text-neon/60 transition-colors duration-200">
                  {showPw ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                  )}
                </button>
              </div>
              {strength && (
                <div className="mt-2.5 px-1">
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.c} rounded-full transition-all duration-500`} style={{ width: strength.w }} />
                  </div>
                  <p className="text-[11px] text-white/30 mt-1.5">{strength.t}</p>
                </div>
              )}
            </div>

            <InputField label="Confirm Password" name="confirmPassword" type="password" placeholder="Re-enter your password"
              icon={<svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>}
            />
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p className="text-xs text-red-400 -mt-2 pl-1">Passwords do not match</p>
            )}

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer pt-2 group">
              <input type="checkbox" className="w-4 h-4 mt-0.5 rounded-md border-dark-border bg-dark-input" required />
              <span className="text-sm text-white/35 group-hover:text-white/50 transition-colors leading-relaxed">
                I agree to the{' '}
                <button type="button" className="text-neon/50 hover:text-neon transition-colors">Terms</button>
                {' '}and{' '}
                <button type="button" className="text-neon/50 hover:text-neon transition-colors">Privacy Policy</button>
              </span>
            </label>

            {/* Submit */}
            <button type="submit" className="btn-neon w-full py-3.5 px-4 bg-neon text-dark-bg font-bold rounded-2xl text-sm tracking-wide relative z-10 mt-2">
              Create Account
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <span className="text-[11px] text-white/25 uppercase tracking-[0.15em] font-medium">or sign up with</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          {/* Social */}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-social flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl text-white/50 text-sm font-medium">
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Google
            </button>
            <button className="btn-social flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl text-white/50 text-sm font-medium">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              GitHub
            </button>
          </div>
        </div>

        {/* Login Link */}
        <p className="text-center mt-8 text-sm text-white/30">
          Already have an account?{' '}
          <Link to="/login" className="text-neon/70 hover:text-neon font-semibold transition-colors duration-200">Sign in</Link>
        </p>

        {/* Footer */}
        <div className="mt-10 text-center">
          <p className="text-[11px] text-white/15 font-mono tracking-wider">
            <span className="text-neon/30">&#9679;</span> campus-ops v2.0 &mdash; encrypted &amp; secure
          </p>
        </div>
      </div>
    </div>
  )
}
