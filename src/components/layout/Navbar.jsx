import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Sun, Moon, ChevronDown, User, BookOpen, LogOut, Settings, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'
import { useGlobalToast } from '../../App'
import { getStoredDarkMode, setStoredDarkMode } from '../../utils/themePreference'
import logoImg from '../../assets/logo.png'

const LINKS = [
  { to: '/',            label: 'Home'        },
  { to: '/ride',        label: 'Book a Ride' },
  { to: '/rental',      label: 'Rent a Car'  },
  { to: '/my-bookings', label: 'My Bookings', auth: true },
  { to: '/about',       label: 'About'       },
  { to: '/contact',     label: 'Contact'     },
]

export default function Navbar() {
  const { pathname }  = useLocation()
  const navigate      = useNavigate()
  const { currentUser, isLoggedIn, isUser, isSuperAdmin, isMidAdmin, logout } = useAuth()
  const { bookings = [], rideHistory = [], notifications = [] } = useApp()
  const showToast = useGlobalToast()

  const [mob,  setMob]  = useState(false)
  const [drop, setDrop] = useState(false)
  const [dark, setDark] = useState(() => getStoredDarkMode())
  const [scrolled, setScrolled] = useState(false)

  const dropRef   = useRef(null)
  const firstName = currentUser?.name?.split(' ')[0] || ''
  const initials  = firstName[0]?.toUpperCase() || 'U'
  const total     = (bookings?.length || 0) + (rideHistory?.length || 0)
  const unreadNotifs = notifications?.filter(n => !n.read)?.length || 0

  // Scroll detection for shadow
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Dark mode toggle
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    setStoredDarkMode(dark)
  }, [dark])

  // Close dropdown on outside click
  useEffect(() => {
    const fn = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  // Close mobile + dropdown on route change
  useEffect(() => { setMob(false); setDrop(false) }, [pathname])

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mob ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mob])

  const doLogout = () => {
    const { name, city, state } = currentUser || {}
    logout()
    showToast('Logged out successfully', 'success')
    navigate('/thankyou', { state: { userName: name, city, state } })
  }

  const isActive = to => to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <header className={`sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-shadow duration-200 ${scrolled ? 'shadow-nav' : ''}`}>

      {/* ── Top info bar — desktop only ── */}
      <div className="hidden lg:block bg-slate-50 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800/60">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-6">
            <span>📍 Pan-India · 50+ Cities</span>
            <span>📞 +91 80 6789 0123</span>
            <span>✉ support@easyride.in</span>
          </div>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            Live Service
          </span>
        </div>
      </div>

      {/* ── Main navbar ── */}
      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="shrink-0 flex items-center" aria-label="EasyRide Home">
          <img
            src={logoImg}
            alt="EasyRide"
            className="h-14 w-auto max-w-[180px] object-contain transition-all duration-200"
            style={dark
              ? { filter: 'brightness(0) invert(1)' }
              : { mixBlendMode: 'multiply' }
            }
            onError={e => {
              e.target.style.display = 'none'
              const span = document.createElement('span')
              span.textContent = 'EasyRide'
              span.style.cssText = 'font-size:20px;font-weight:800;color:#2563EB;font-family:Poppins,sans-serif'
              e.target.parentNode.appendChild(span)
            }}
          />
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden lg:flex items-center gap-0.5 flex-1 justify-center" aria-label="Primary navigation">
          {LINKS.map(({ to, label, auth }) => {
            if (auth && !isLoggedIn) return null
            const active = isActive(to)
            return (
              <Link key={to} to={to}
                className={`relative px-4 py-2 text-sm font-medium rounded-xl transition-all duration-150
                  ${active
                    ? 'text-accent bg-accent-light dark:bg-blue-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}>
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Right controls */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">

          {/* Dark mode */}
          <button
            onClick={() => setDark(v => !v)}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isLoggedIn ? (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDrop(v => !v)}
                aria-haspopup="true"
                aria-expanded={drop}
                className="flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                {/* Avatar */}
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-accent to-blue-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {initials}
                </div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 max-w-[88px] truncate">
                  {firstName}
                </span>
                <ChevronDown size={13} className={`text-slate-400 transition-transform duration-200 ${drop ? 'rotate-180' : ''}`} />
              </button>

              {drop && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-modal z-50 overflow-hidden animate-fade-up">
                  {/* User info */}
                  <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-blue-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{currentUser?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{currentUser?.email}</p>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      {isSuperAdmin && <span className="badge bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">👑 Super Admin</span>}
                      {isMidAdmin   && <span className="badge bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">🔧 Mid Admin</span>}
                      {isUser       && <span className="badge bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">👤 User</span>}
                    </div>
                  </div>

                  {/* Links */}
                  <div className="p-1.5 space-y-0.5">
                    {isUser && <>
                      <DropLink to="/profile"     icon={<User size={14}/>}     label="My Profile" />
                      <DropLink to="/my-bookings" icon={<BookOpen size={14}/>} label="My Bookings" />
                    </>}
                    {isSuperAdmin && <DropLink to="/superadmin" icon={<Settings size={14}/>} label="Admin Panel" />}
                    {isMidAdmin   && <DropLink to="/midadmin"   icon={<Settings size={14}/>} label="Admin Panel" />}
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
                      <button onClick={doLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login"    className="btn-secondary text-sm px-4 py-2">Login</Link>
              <Link to="/register" className="btn-primary  text-sm px-4 py-2">Get Started</Link>
            </div>
          )}
        </div>

        {/* Mobile: dark + hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button onClick={() => setDark(v => !v)} aria-label="Toggle dark mode"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => setMob(v => !v)} aria-label={mob ? 'Close menu' : 'Open menu'}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            {mob ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* ── Mobile menu overlay ── */}
      {mob && (
        <div className="lg:hidden fixed inset-0 top-[calc(4rem+2rem)] z-40 bg-white dark:bg-slate-900 overflow-y-auto animate-fade-down">
          <div className="px-4 py-4 space-y-1">
            {LINKS.map(({ to, label, auth }) => {
              if (auth && !isLoggedIn) return null
              const active = isActive(to)
              return (
                <Link key={to} to={to}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-medium transition-all
                    ${active
                      ? 'bg-accent-light dark:bg-blue-950/40 text-accent'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}>
                  {label}
                  {to === '/my-bookings' && total > 0 && (
                    <span className="badge bg-accent text-white">{total > 9 ? '9+' : total}</span>
                  )}
                </Link>
              )
            })}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-4">
            {isLoggedIn ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-2xl mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-blue-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{currentUser?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{currentUser?.email}</p>
                  </div>
                </div>
                {isUser && <>
                  <MobLink to="/profile"     label="👤 My Profile" />
                  <MobLink to="/my-bookings" label="📋 My Bookings" />
                </>}
                {isSuperAdmin && <MobLink to="/superadmin" label="⚙️ Admin Panel" />}
                {isMidAdmin   && <MobLink to="/midadmin"   label="⚙️ Admin Panel" />}
                <button onClick={doLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-2xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-2">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login"    className="btn-secondary justify-center py-3">Login</Link>
                <Link to="/register" className="btn-primary  justify-center py-3">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function DropLink({ to, icon, label, badge }) {
  return (
    <Link to={to}
      className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
      <span className="flex items-center gap-2.5">
        <span className="text-slate-400">{icon}</span>{label}
      </span>
      {badge && <span className="badge bg-accent text-white text-[10px] px-1.5">{badge > 9 ? '9+' : badge}</span>}
    </Link>
  )
}

function MobLink({ to, label }) {
  return (
    <Link to={to}
      className="flex px-4 py-3 rounded-2xl text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
      {label}
    </Link>
  )
}
