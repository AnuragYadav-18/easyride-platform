import { createContext, lazy, Suspense, useContext, useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import ErrorBoundary from './components/shared/ErrorBoundary'
import OfflineBanner from './components/shared/OfflineBanner'
import ToastContainer from './components/shared/Toast'
import { useToast } from './hooks/useToast'
import { routeModuleLoaders, warmEssentialRoutes } from './utils/routePrefetch'

const { loadLogin, loadRegister, loadGreeting, loadThankYou, loadRide, loadRental, loadMyBookings, loadProfile, loadAboutContact, loadSuperAdmin, loadMidAdmin } = routeModuleLoaders
const Login = lazy(loadLogin)
const Register = lazy(loadRegister)
const Greeting = lazy(loadGreeting)
const ThankYou = lazy(loadThankYou)
const Ride = lazy(loadRide)
const Rental = lazy(loadRental)
const MyBookings = lazy(loadMyBookings)
const Profile = lazy(loadProfile)
const About = lazy(() => loadAboutContact().then(mod => ({ default: mod.About })))
const Contact = lazy(() => loadAboutContact().then(mod => ({ default: mod.Contact })))
const SuperAdmin = lazy(loadSuperAdmin)
const SuperAdminMidAdmins = lazy(() => import('./pages/SuperAdminMidAdmins'))
const SuperAdminUsersBackend = lazy(() => import('./pages/SuperAdminUsersBackend'))
const SuperAdminVehiclesBackend = lazy(() => import('./pages/SuperAdminVehiclesBackend'))
const SuperAdminDriversBackend = lazy(() => import('./pages/SuperAdminDriversBackend'))
const SuperAdminDashboardBackend = lazy(() => import('./pages/SuperAdminDashboardBackend'))
const MidAdmin = lazy(loadMidAdmin)
const MidAdminVehiclesBackend = lazy(() => import('./pages/MidAdminVehiclesBackend'))
const MidAdminDriversBackend = lazy(() => import('./pages/MidAdminDriversBackend'))
const MidAdminDashboardBackend = lazy(() => import('./pages/MidAdminDashboardBackend'))
const BackendRide = lazy(() => import('./pages/BackendRide'))
const BackendRental = lazy(() => import('./pages/BackendRental'))
const BackendMyBookings = lazy(() => import('./pages/BackendMyBookings'))

export const ToastCtx = createContext(null)
export const useGlobalToast = () => useContext(ToastCtx)

function RouteLoader() { return <div className="page-bg flex items-center justify-center py-20 px-4"><div className="text-center"><div className="w-10 h-10 mx-auto border-4 border-slate-200 border-t-accent rounded-full animate-spin mb-4" /><p className="text-sm text-slate-500 dark:text-slate-400">Loading page...</p></div></div> }
function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }) }, [pathname]); return null }
function RouteWarmup() { useEffect(() => { let idleId = null; const timerId = window.setTimeout(() => { if (typeof window.requestIdleCallback === 'function') idleId = window.requestIdleCallback(warmEssentialRoutes, { timeout: 300 }); else warmEssentialRoutes() }, 0); return () => { window.clearTimeout(timerId); if (idleId !== null && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId) } }, []); return null }
function SessionManager() { const { currentUser, logout } = useAuth(); const showToast = useGlobalToast(); useEffect(() => { if (!currentUser) return; const sessionTimeout = 60 * 60 * 1000; const warningTime = 1 * 60 * 1000; let warningTimer; let logoutTimer; const resetTimers = () => { clearTimeout(warningTimer); clearTimeout(logoutTimer); warningTimer = setTimeout(() => showToast('Session expiring in 1 minute due to inactivity.', 'error', 10000), sessionTimeout - warningTime); logoutTimer = setTimeout(() => { logout(); showToast('You have been logged out due to inactivity.', 'error') }, sessionTimeout) }; const handleActivity = () => resetTimers(); const events = ['mousedown', 'keydown', 'scroll', 'touchstart']; events.forEach(eventName => window.addEventListener(eventName, handleActivity)); resetTimers(); return () => { events.forEach(eventName => window.removeEventListener(eventName, handleActivity)); clearTimeout(warningTimer); clearTimeout(logoutTimer) } }, [currentUser, logout, showToast]); return null }
function RequireAuth({ children }) { const { isLoggedIn } = useAuth(); const location = useLocation(); return isLoggedIn ? children : <Navigate to="/login" state={{ from: location.pathname }} replace /> }
function SuperOnly({ children }) { const { isLoggedIn, isSuperAdmin } = useAuth(); if (!isLoggedIn) return <Navigate to="/login" replace />; if (!isSuperAdmin) return <Navigate to="/" replace />; return children }
function MidOnly({ children }) { const { isLoggedIn, isMidAdmin } = useAuth(); if (!isLoggedIn) return <Navigate to="/login" replace />; if (!isMidAdmin) return <Navigate to="/" replace />; return children }
function GuestOnly({ children }) { const { isLoggedIn, isSuperAdmin, isMidAdmin } = useAuth(); if (!isLoggedIn) return children; if (isSuperAdmin) return <Navigate to="/superadmin" replace />; if (isMidAdmin) return <Navigate to="/midadmin" replace />; return <Navigate to="/" replace /> }
function Layout({ children }) { return <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}><Navbar /><main style={{ flex: 1 }}>{children}</main><Footer /></div> }
function TYPage() { const { state } = useLocation(); return <ThankYou userName={state?.userName} city={state?.city} state={state?.state} /> }
function NotFound() { return <div className="page-bg flex items-center justify-center px-4"><div className="text-center py-20"><p className="text-8xl font-bold text-slate-200 dark:text-slate-800 mb-6 select-none">404</p><h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-3">Page Not Found</h1><p className="text-slate-500 dark:text-slate-400 text-sm mb-8">This page doesn't exist.</p><Link to="/" className="btn-primary px-8 py-3">Go Home</Link></div></div> }
function AppRoutes() { const { toasts, show, dismiss } = useToast(); return <ToastCtx.Provider value={show}><SessionManager /><RouteWarmup /><OfflineBanner /><ScrollTop /><ErrorBoundary><Suspense fallback={<RouteLoader />}><Routes><Route path="/login" element={<GuestOnly><Login /></GuestOnly>} /><Route path="/register" element={<GuestOnly><Register /></GuestOnly>} /><Route path="/greeting" element={<Greeting />} /><Route path="/thankyou" element={<TYPage />} /><Route path="/superadmin/admins" element={<SuperOnly><SuperAdminMidAdmins /></SuperOnly>} /><Route path="/superadmin/users" element={<SuperOnly><SuperAdminUsersBackend /></SuperOnly>} /><Route path="/superadmin/vehicles" element={<SuperOnly><SuperAdminVehiclesBackend /></SuperOnly>} /><Route path="/superadmin/drivers" element={<SuperOnly><SuperAdminDriversBackend /></SuperOnly>} /><Route path="/superadmin" element={<SuperOnly><SuperAdminDashboardBackend /></SuperOnly>} /><Route path="/superadmin/*" element={<SuperOnly><SuperAdmin /></SuperOnly>} /><Route path="/midadmin/vehicles" element={<MidOnly><MidAdminVehiclesBackend /></MidOnly>} /><Route path="/midadmin/drivers" element={<MidOnly><MidAdminDriversBackend /></MidOnly>} /><Route path="/midadmin" element={<MidOnly><MidAdminDashboardBackend /></MidOnly>} /><Route path="/midadmin/*" element={<MidOnly><MidAdmin /></MidOnly>} /><Route path="/" element={<Layout><Home /></Layout>} /><Route path="/about" element={<Layout><About /></Layout>} /><Route path="/contact" element={<Layout><Contact /></Layout>} /><Route path="/ride" element={<RequireAuth><Layout><BackendRide /></Layout></RequireAuth>} /><Route path="/rental" element={<RequireAuth><Layout><BackendRental /></Layout></RequireAuth>} /><Route path="/rental/book/:id" element={<RequireAuth><Layout><BackendRental /></Layout></RequireAuth>} /><Route path="/my-bookings" element={<RequireAuth><Layout><BackendMyBookings /></Layout></RequireAuth>} /><Route path="/profile" element={<RequireAuth><Layout><Profile /></Layout></RequireAuth>} /><Route path="*" element={<Layout><NotFound /></Layout>} /></Routes></Suspense></ErrorBoundary><ToastContainer toasts={toasts} dismiss={dismiss} /></ToastCtx.Provider> }
export default function App() { return <BrowserRouter><AuthProvider><AppProvider><AppRoutes /></AppProvider></AuthProvider></BrowserRouter> }