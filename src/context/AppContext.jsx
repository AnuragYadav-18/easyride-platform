import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const AppContext = createContext(null);
const STORAGE_KEYS = ['er_bookings', 'er_rides', 'er_enquiries', 'er_notifications', 'er_favourites', 'er_recent'];

// ── Safe localStorage ──────────────────────────────────────────────────────
const safeGet = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

const safeSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) {
    if (e.name === 'QuotaExceededError') console.warn('localStorage full');
    return false;
  }
};

// ── Data cleanup: remove entries older than 90 days ────────────────────────
const cleanOld = (arr) => {
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
  return arr.filter(b => new Date(b.createdAt).getTime() > cutoff);
};

// ── Validate data shape from localStorage ─────────────────────────────────
const validateBookings = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr.filter(b => b && typeof b === 'object' && b.id && b.createdAt);
};

const buildStateFromStorage = () => ({
  bookings:    validateBookings(cleanOld(safeGet('er_bookings', []))),
  rideHistory: validateBookings(cleanOld(safeGet('er_rides', []))),
  enquiries:    validateBookings(safeGet('er_enquiries', [])),
  notifications:safeGet('er_notifications', []),
  favourites:   safeGet('er_favourites', []),
  recentViews:  safeGet('er_recent', []),
});

const initialState = buildStateFromStorage();

// ── Unique ID generator (collision-safe) ───────────────────────────────────
let _seq = 0;
const genId = (prefix) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}${(++_seq).toString(36).toUpperCase()}`;

const reducer = (state, action) => {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload };
    case 'ADD_BOOKING':
      return { ...state, bookings: [action.payload, ...state.bookings] };
    case 'ADD_RIDE':
      return { ...state, rideHistory: [action.payload, ...state.rideHistory] };
    case 'ADD_ENQUIRY':
      return { ...state, enquiries: [action.payload, ...state.enquiries] };
    case 'CANCEL_BOOKING':
      return {
        ...state,
        bookings: state.bookings.map(b =>
          b.id === action.payload ? { ...b, status: 'Cancelled', cancelledAt: new Date().toISOString() } : b
        ),
      };
    case 'UPDATE_BOOKING_STATUS':
      return {
        ...state,
        bookings: state.bookings.map(b =>
          b.id === action.payload.id ? { ...b, status: action.payload.status } : b
        ),
        rideHistory: state.rideHistory.map(r =>
          r.id === action.payload.id ? { ...r, status: action.payload.status } : r
        ),
      };
    case 'RESOLVE_ENQUIRY':
      return {
        ...state,
        enquiries: state.enquiries.map(e =>
          e.id === action.payload ? { ...e, resolved: true, resolvedAt: new Date().toISOString() } : e
        ),
      };
    case 'RATE_RIDE':
      return {
        ...state,
        rideHistory: state.rideHistory.map(r =>
          r.id === action.payload.id ? { ...r, rating: action.payload.rating, review: action.payload.review } : r
        ),
      };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'TOGGLE_FAVOURITE':
      return {
        ...state,
        favourites: state.favourites.includes(action.payload)
          ? state.favourites.filter(id => id !== action.payload)
          : [...state.favourites, action.payload],
      };
    case 'ADD_NOTIFICATION': {
      const notifs = [action.payload, ...state.notifications].slice(0, 50);
      return { ...state, notifications: notifs };
    }
    case 'MARK_NOTIF_READ':
      return { ...state, notifications: state.notifications.map(n => n.id === action.payload ? { ...n, read: true } : n) };
    case 'MARK_ALL_READ':
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };
    case 'ADD_RECENT_VIEW': {
      const recent = [action.payload, ...state.recentViews.filter(id => id !== action.payload)].slice(0, 5);
      return { ...state, recentViews: recent };
    }
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const syncFromStorage = () => {
      dispatch({ type: 'HYDRATE', payload: buildStateFromStorage() });
    };

    const handleStorage = (event) => {
      if (!event.key || STORAGE_KEYS.includes(event.key)) {
        syncFromStorage();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Persist to localStorage on every state change
  useEffect(() => {
    safeSet('er_bookings',   state.bookings);
    safeSet('er_rides',      state.rideHistory);
    safeSet('er_enquiries',     state.enquiries);
    safeSet('er_notifications',  state.notifications);
    safeSet('er_favourites', state.favourites);
    safeSet('er_recent',     state.recentViews);
  }, [state]);

  const addBooking    = useCallback((booking) => {
    const id = genId('ER');
    dispatch({
      type: 'ADD_BOOKING',
      payload: {
        ...booking,
        id,
        status: booking.status || 'Confirmed',
        createdAt: booking.createdAt || new Date().toISOString(),
      },
    });
    return id;
  }, []);

  const addRide       = useCallback((ride) => {
    const id = genId('RD');
    dispatch({ type: 'ADD_RIDE', payload: { ...ride, id, status: 'Completed', createdAt: new Date().toISOString() } });
    return id;
  }, []);

  const addNotification = useCallback((message, type = 'info') => {
    const id = genId('N');
    dispatch({ type: 'ADD_NOTIFICATION', payload: { id, message, type, read: false, createdAt: new Date().toISOString() } });
  }, []);

  const markNotifRead  = useCallback((id) => dispatch({ type: 'MARK_NOTIF_READ', payload: id }), []);
  const markAllRead    = useCallback(() => dispatch({ type: 'MARK_ALL_READ' }), []);

  const addEnquiry    = useCallback((enquiry) => {
    const id = genId('ENQ');
    dispatch({ type: 'ADD_ENQUIRY', payload: { ...enquiry, id, resolved: false, createdAt: new Date().toISOString() } });
    return id;
  }, []);

  const cancelBooking   = useCallback((id) => dispatch({ type: 'CANCEL_BOOKING',   payload: id }), []);
  const updateBookingStatus = useCallback((id, status) => dispatch({ type: 'UPDATE_BOOKING_STATUS', payload: { id, status } }), []);
  const resolveEnquiry  = useCallback((id) => dispatch({ type: 'RESOLVE_ENQUIRY',  payload: id }), []);
  const rateRide        = useCallback((id, rating, review) => dispatch({ type: 'RATE_RIDE', payload: { id, rating, review } }), []);
  const setUser         = useCallback((user) => dispatch({ type: 'SET_USER', payload: user }), []);
  const toggleFavourite = useCallback((id) => dispatch({ type: 'TOGGLE_FAVOURITE', payload: id }), []);
  const addRecentView   = useCallback((id) => dispatch({ type: 'ADD_RECENT_VIEW',  payload: id }), []);

  // Derived stats — exclude cancelled from revenue
  const stats = {
    totalBookings: state.bookings.length + state.rideHistory.length,
    totalRevenue:  [...state.bookings, ...state.rideHistory]
      .filter(b => b.status !== 'Cancelled')
      .reduce((s, b) => s + (Number(b.total) || Number(b.fare) || 0), 0),
    rideCount:      state.rideHistory.length,
    rentalCount:    state.bookings.length,
    cancelCount:    state.bookings.filter(b => b.status === 'Cancelled').length,
    enquiryCount:   state.enquiries.length,
    unresolvedCount:state.enquiries.filter(e => !e.resolved).length,
  };

  return (
    <AppContext.Provider value={{
      ...state, addBooking, addRide, addEnquiry,
      addNotification, markNotifRead, markAllRead,
      cancelBooking, updateBookingStatus, resolveEnquiry, rateRide,
      setUser, toggleFavourite, addRecentView, stats,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};
