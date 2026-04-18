import { Toaster } from 'react-hot-toast'

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#fff',
          color: '#22c55e', // Tailwind green-500
          borderRadius: '1rem',
          boxShadow: '0 4px 24px 0 rgba(34,197,94,0.08)',
          fontWeight: 600,
          fontSize: '1rem',
          padding: '1rem 1.5rem',
        },
        success: {
          iconTheme: {
            primary: '#22c55e',
            secondary: '#fff',
          },
        },
      }}
    />
  )
}
