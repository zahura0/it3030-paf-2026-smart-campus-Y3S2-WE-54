import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-light-bg flex flex-col relative overflow-hidden font-sans">
      {/* Background blobs */}
      <div className="fixed top-[-10%] left-[-8%] w-[700px] h-[700px] rounded-full bg-primary opacity-[0.18] blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-12%] right-[-8%] w-[550px] h-[550px] rounded-full bg-accent-orange opacity-[0.20] blur-[100px] pointer-events-none" />
      <div className="fixed top-[40%] left-[60%] w-[400px] h-[400px] rounded-full bg-accent-gold opacity-[0.20] blur-[80px] pointer-events-none" />

      {/* Grid bg */}
      <div className="fixed inset-0 animate-grid-fade pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(0,0,123,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,123,0.06) 1px, transparent 1px)',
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
