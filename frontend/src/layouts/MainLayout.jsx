import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col relative overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="fixed top-[-10%] left-[-8%] w-[700px] h-[700px] rounded-full bg-neon opacity-[0.12] blur-[150px] pointer-events-none" />
      <div className="fixed bottom-[-12%] right-[-8%] w-[550px] h-[550px] rounded-full bg-neon opacity-[0.09] blur-[160px] pointer-events-none" />
      <div className="fixed top-[40%] left-[60%] w-[400px] h-[400px] rounded-full bg-emerald-400 opacity-[0.07] blur-[120px] pointer-events-none" />

      {/* Grid bg */}
      <div className="fixed inset-0 animate-grid-fade pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(57,255,20,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(57,255,20,0.15) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }} />

      <Header />
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
