import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { createContext, useContext, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppProvider } from './context/AppContext'
import { useToast } from './hooks/useToast'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ToastContainer from './components/shared/Toast'
import OfflineBanner from './components/shared/OfflineBanner'
import Home       from './pages/Home'
import Login      from './pages/Login'
import Register   from './pages/Register'
import Greeting   from './pages/Greeting'
import ThankYou   from './pages/ThankYou'
import Ride       from './pages/Ride'
import Rental     from './pages/Rental'
import MyBookings from './pages/MyBookings'
import Profile    from './pages/Profile'
import { About, Contact } from './pages/AboutContact'
import SuperAdmin from './pages/SuperAdmin'
import MidAdmin   from './pages/MidAdmin'

export const ToastCtx = createContext(null)
export const useGlobalToast = () => useContext(ToastCtx)

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo({ top: 0, behavior: 'instant' }), [pathname])
  return null
}

function SessionManager() {
  const { currentUser, logout } = useAuth()
  const showToast = useGlobalToast()

  useEffect(() => {
    if (!currentUser) return

    const SESSION_TIMEOUT = 60 * 60 * 1000 // 1 hour
    const WARNING_TIME = 1 * 60 * 1000 // 1 minute

    let warningTimer
    let logoutTimer

    const resetTimers = () => {
      clearTimeout(warningTimer)
      clearTimeout(logoutTimer)

      warningTimer = setTimeout(() => {
        showToast('⚠️ Session expiring in 1 minute due to inactivity.', 'error', 10000)
      }, SESSION_TIMEOUT - WARNING_TIME)

      logoutTimer = setTimeout(() => {
        logout()
        showToast('You have been logged out due to inactivity.', 'error')
      }, SESSION_TIMEOUT)
    }

    const handleActivity = () => resetTimers()
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, handleActivity))
    resetTimers()

    return () => {
      events.forEach(e => window.removeEventListener(e, handleActivity))
      clearTimeout(warningTimer)
      clearTimeout(logoutTimer)
    }
  }, [currentUser, logout, showToast])

  return null
}

function RequireAuth({ children }) {
  const { isLoggedIn } = useAuth()
  const location = useLocation()
  return isLoggedIn ? children : <Navigate to="/login" state={{ from: location.pathname }} replace />
}
function SuperOnly({ children }) {
  const { isLoggedIn, isSuperAdmin } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!isSuperAdmin) return <Navigate to="/" replace />
  return children
}
function MidOnly({ children }) {
  const { isLoggedIn, isMidAdmin } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!isMidAdmin) return <Navigate to="/" replace />
  return children
}
function GuestOnly({ children }) {
  const { isLoggedIn, isSuperAdmin, isMidAdmin } = useAuth()
  if (!isLoggedIn) return children
  if (isSuperAdmin) return <Navigate to="/superadmin" replace />
  if (isMidAdmin)   return <Navigate to="/midadmin" replace />
  return <Navigate to="/" replace />
}

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  )
}

function TYPage() {
  const { state } = useLocation()
  return <ThankYou userName={state?.userName} city={state?.city} state={state?.state} />
}

function NotFound() {
  return (
    <div className="page-bg flex items-center justify-center px-4">
      <div className="text-center py-20">
        <p className="text-8xl font-bold text-slate-200 dark:text-slate-800 mb-6 select-none">404</p>
        <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-3">Page Not Found</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">This page doesn't exist.</p>
        <a href="/" className="btn-primary px-8 py-3">← Go Home</a>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { toasts, show, dismiss } = useToast()
  return (
    <ToastCtx.Provider value={show}>
      <SessionManager />
      <OfflineBanner />
      <ScrollTop />
      <Routes>
        {/* No navbar */}
        <Route path="/login"        element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register"     element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/greeting"     element={<Greeting />} />
        <Route path="/thankyou"     element={<TYPage />} />
        {/* Admin */}
        <Route path="/superadmin/*" element={<SuperOnly><SuperAdmin /></SuperOnly>} />
        <Route path="/midadmin/*"   element={<MidOnly><MidAdmin /></MidOnly>} />
        {/* Public */}
        <Route path="/"        element={<Layout><Home /></Layout>} />
        <Route path="/about"   element={<Layout><About /></Layout>} />
        <Route path="/contact" element={<Layout><Contact /></Layout>} />
        {/* Protected */}
        <Route path="/ride"            element={<RequireAuth><Layout><Ride /></Layout></RequireAuth>} />
        <Route path="/rental"          element={<RequireAuth><Layout><Rental /></Layout></RequireAuth>} />
        <Route path="/rental/book/:id" element={<RequireAuth><Layout><Rental /></Layout></RequireAuth>} />
        <Route path="/my-bookings"     element={<RequireAuth><Layout><MyBookings /></Layout></RequireAuth>} />
        <Route path="/profile"         element={<RequireAuth><Layout><Profile /></Layout></RequireAuth>} />
        {/* 404 */}
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastCtx.Provider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppRoutes />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
