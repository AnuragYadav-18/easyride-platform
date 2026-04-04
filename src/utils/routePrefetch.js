const loadLogin = () => import('../pages/Login')
const loadRegister = () => import('../pages/Register')
const loadGreeting = () => import('../pages/Greeting')
const loadThankYou = () => import('../pages/ThankYou')
const loadRide = () => import('../pages/Ride')
const loadRental = () => import('../pages/Rental')
const loadMyBookings = () => import('../pages/MyBookings')
const loadProfile = () => import('../pages/Profile')
const loadAboutContact = () => import('../pages/AboutContact')
const loadSuperAdmin = () => import('../pages/SuperAdmin')
const loadMidAdmin = () => import('../pages/MidAdmin')
const loadRideMap = () => import('../components/shared/RideMap')
const loadReceipt = () => import('../components/shared/Receipt')

const ROUTE_LOADERS = {
  '/login': [loadLogin],
  '/register': [loadRegister],
  '/greeting': [loadGreeting],
  '/thankyou': [loadThankYou],
  '/ride': [loadRide, loadRideMap, loadReceipt],
  '/rental': [loadRental, loadReceipt],
  '/my-bookings': [loadMyBookings],
  '/profile': [loadProfile],
  '/about': [loadAboutContact],
  '/contact': [loadAboutContact],
  '/superadmin': [loadSuperAdmin],
  '/midadmin': [loadMidAdmin],
}

const warmedKeys = new Set()

function runLoader(loader) {
  void loader().catch(() => {})
}

export function warmEssentialRoutes() {
  Object.values(ROUTE_LOADERS)
    .flat()
    .forEach(runLoader)
}

export function prefetchRoute(pathname) {
  if (!pathname) return

  const normalized = pathname === '/' ? pathname : pathname.replace(/\/+$/, '')
  const matchedKey = Object.keys(ROUTE_LOADERS)
    .filter(route => route === '/' ? normalized === '/' : normalized === route || normalized.startsWith(`${route}/`))
    .sort((a, b) => b.length - a.length)[0]

  if (!matchedKey || warmedKeys.has(matchedKey)) return

  warmedKeys.add(matchedKey)
  ROUTE_LOADERS[matchedKey].forEach(runLoader)
}

export const routeModuleLoaders = {
  loadLogin,
  loadRegister,
  loadGreeting,
  loadThankYou,
  loadRide,
  loadRental,
  loadMyBookings,
  loadProfile,
  loadAboutContact,
  loadSuperAdmin,
  loadMidAdmin,
}
