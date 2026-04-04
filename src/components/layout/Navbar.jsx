import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  User,
  BookOpen,
  LogOut,
  Settings,
  Bell,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'
import { useGlobalToast } from '../../App'
import { getStoredDarkMode, setStoredDarkMode } from '../../utils/themePreference'
import { prefetchRoute } from '../../utils/routePrefetch'
import BrandLogo from '../shared/BrandLogo'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/ride', label: 'Book a Ride' },
  { to: '/rental', label: 'Rent a Car' },
  { to: '/my-bookings', label: 'My Bookings', auth: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { currentUser, isLoggedIn, isUser, isSuperAdmin, isMidAdmin, logout } = useAuth()
  const { bookings = [], rideHistory = [], notifications = [] } = useApp()
  const showToast = useGlobalToast()

  const [mob, setMob] = useState(false)
  const [drop, setDrop] = useState(false)
  const [dark, setDark] = useState(() => getStoredDarkMode())
  const [scrolled, setScrolled] = useState(false)

  const dropRef = useRef(null)
  const firstName = currentUser?.name?.split(' ')[0] || ''
  const initials = firstName[0]?.toUpperCase() || 'U'
  const total = (bookings?.length || 0) + (rideHistory?.length || 0)
  const unreadNotifs = notifications?.filter(notification => !notification.read)?.length || 0

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    setStoredDarkMode(dark)
  }, [dark])

  useEffect(() => {
    const handleOutsideClick = event => {
      if (dropRef.current && !dropRef.current.contains(event.target)) {
        setDrop(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    setMob(false)
    setDrop(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mob ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mob])

  const doLogout = () => {
    const { name, city, state } = currentUser || {}
    logout()
    showToast('Logged out successfully', 'success')
    navigate('/thankyou', { state: { userName: name, city, state } })
  }

  const showNotifications = () => {
    if (!isLoggedIn) return

    if (!unreadNotifs) {
      showToast('No new notifications right now.', 'info')
      return
    }

    showToast(`You have ${unreadNotifs} unread notification${unreadNotifs > 1 ? 's' : ''}.`, 'info')
  }

  const isActive = to => (to === '/' ? pathname === '/' : pathname.startsWith(to))
  const getPrefetchHandlers = to => ({
    onMouseEnter: () => prefetchRoute(to),
    onFocus: () => prefetchRoute(to),
    onTouchStart: () => prefetchRoute(to),
  })

  return (
    <header
      className={`sticky top-0 z-50 border-b border-slate-200/90 bg-white transition-all duration-300 dark:border-slate-800/90 dark:bg-slate-900 ${
        scrolled ? 'shadow-nav' : ''
      }`}
    >
      <div className="hidden lg:block border-b border-slate-100/80 bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:border-slate-800/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="max-w-site mx-auto flex h-9 items-center justify-between px-4 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} className="text-accent/80" />
              Pan-India · 50+ Cities
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone size={12} className="text-pink-500/80" />
              +91 80 6789 0123
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail size={12} className="text-slate-400" />
              support@easyride.in
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
            Live Service
          </span>
        </div>
      </div>

      <div className="max-w-site mx-auto flex h-[78px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-5 lg:px-8">
        <Link
          to="/"
          className="flex h-12 w-[142px] shrink-0 items-center sm:h-14 sm:w-[172px] lg:h-[58px] lg:w-[188px]"
          aria-label="EasyRide Home"
        >
          <BrandLogo
            alt="EasyRide"
            size="xl"
            tone={dark ? 'inverse' : 'default'}
            className="w-full justify-start"
            imageClassName="-ml-0.5 origin-left scale-[0.98] transition-all duration-200 sm:scale-[1.04] lg:scale-[1.12]"
          />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1.5 lg:flex" aria-label="Primary navigation">
          {LINKS.map(({ to, label, auth }) => {
            if (auth && !isLoggedIn) return null

            const active = isActive(to)

            return (
              <Link
                key={to}
                to={to}
                {...getPrefetchHandlers(to)}
                className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-accent-light text-accent shadow-sm ring-1 ring-blue-100 dark:bg-blue-950/40 dark:ring-blue-900/40'
                    : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <button
            onClick={() => setDark(value => !value)}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-500 transition-all hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isLoggedIn && (
            <button
              onClick={showNotifications}
              title="Notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-500 transition-all hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Bell size={16} />
              {unreadNotifs > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white shadow-sm">
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </span>
              )}
            </button>
          )}

          {isLoggedIn ? (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDrop(value => !value)}
                aria-haspopup="true"
                aria-expanded={drop}
                className="flex h-10 items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 pl-1.5 pr-3.5 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/80 dark:hover:bg-slate-800"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-blue-700 text-xs font-bold text-white">
                  {initials}
                </div>
                <span className="max-w-[88px] truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {firstName}
                </span>
                <ChevronDown
                  size={13}
                  className={`text-slate-400 transition-transform duration-200 ${drop ? 'rotate-180' : ''}`}
                />
              </button>

              {drop && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-modal dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue-700 text-sm font-bold text-white">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{currentUser?.name}</p>
                        <p className="truncate text-xs text-slate-500">{currentUser?.email}</p>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      {isSuperAdmin && (
                        <span className="badge bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                          Super Admin
                        </span>
                      )}
                      {isMidAdmin && (
                        <span className="badge bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                          Mid Admin
                        </span>
                      )}
                      {isUser && (
                        <span className="badge bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          User
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-0.5 p-1.5">
                    {isUser && (
                      <>
                        <DropLink to="/profile" icon={<User size={14} />} label="My Profile" />
                        <DropLink to="/my-bookings" icon={<BookOpen size={14} />} label="My Bookings" />
                      </>
                    )}
                    {isSuperAdmin && <DropLink to="/superadmin" icon={<Settings size={14} />} label="Admin Panel" />}
                    {isMidAdmin && <DropLink to="/midadmin" icon={<Settings size={14} />} label="Admin Panel" />}
                    <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
                      <button
                        onClick={doLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <LogOut size={14} />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                {...getPrefetchHandlers('/login')}
                className="btn-secondary px-5 py-2.5 text-sm shadow-sm"
              >
                Login
              </Link>
              <Link
                to="/register"
                {...getPrefetchHandlers('/register')}
                className="btn-primary px-5 py-2.5 text-sm shadow-lg shadow-slate-900/10"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setDark(value => !value)}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-500 transition-all hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setMob(value => !value)}
            aria-label={mob ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-600 transition-all hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {mob ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mob && (
        <div
          className="absolute left-0 right-0 top-full z-40 overflow-y-auto border-t border-slate-200/80 bg-white shadow-[0_24px_60px_-40px_rgba(15,23,42,0.55)] animate-fade-down dark:border-slate-800/80 dark:bg-slate-900 lg:hidden"
          style={{ height: 'calc(100dvh - 78px)' }}
        >
          <div className="space-y-1 px-4 py-4">
            {LINKS.map(({ to, label, auth }) => {
              if (auth && !isLoggedIn) return null

              const active = isActive(to)

              return (
                <Link
                  key={to}
                  to={to}
                  {...getPrefetchHandlers(to)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-accent-light text-accent dark:bg-blue-950/40'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                  {to === '/my-bookings' && total > 0 && (
                    <span className="badge bg-accent text-white">{total > 9 ? '9+' : total}</span>
                  )}
                </Link>
              )
            })}
          </div>

          <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
            {isLoggedIn ? (
              <div className="space-y-1">
                <div className="mb-3 flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue-700 text-sm font-bold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{currentUser?.name}</p>
                    <p className="truncate text-xs text-slate-500">{currentUser?.email}</p>
                  </div>
                </div>

                {isUser && (
                  <>
                    <MobLink to="/profile" icon={<User size={15} />} label="My Profile" />
                    <MobLink to="/my-bookings" icon={<BookOpen size={15} />} label="My Bookings" />
                  </>
                )}
                {isSuperAdmin && <MobLink to="/superadmin" icon={<Settings size={15} />} label="Admin Panel" />}
                {isMidAdmin && <MobLink to="/midadmin" icon={<Settings size={15} />} label="Admin Panel" />}

                <button
                  onClick={doLogout}
                  className="mt-2 flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-sm text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" {...getPrefetchHandlers('/login')} className="btn-secondary justify-center py-3">
                  Login
                </Link>
                <Link to="/register" {...getPrefetchHandlers('/register')} className="btn-primary justify-center py-3">
                  Get Started
                </Link>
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
    <Link
      to={to}
      onMouseEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onTouchStart={() => prefetchRoute(to)}
      className="flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <span className="flex items-center gap-2.5">
        <span className="text-slate-400">{icon}</span>
        {label}
      </span>
      {badge && <span className="badge bg-accent px-1.5 text-[10px] text-white">{badge > 9 ? '9+' : badge}</span>}
    </Link>
  )
}

function MobLink({ to, icon, label }) {
  return (
    <Link
      to={to}
      onMouseEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onTouchStart={() => prefetchRoute(to)}
      className="flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <span className="text-slate-400">{icon}</span>
      {label}
    </Link>
  )
}
