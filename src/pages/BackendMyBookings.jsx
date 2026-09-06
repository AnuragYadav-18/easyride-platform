import { useEffect, useState } from 'react'
import { bookingApi } from '../services/bookingApi'
import { rideApi } from '../services/rideApi'
import { rentalApi } from '../services/rentalApi'
import { useGlobalToast } from '../App'

const statusClass = status => status === 'COMPLETED' ? 'text-green-600 bg-green-50 dark:bg-green-950/30' : status === 'CANCELLED' || status === 'REJECTED' ? 'text-red-600 bg-red-50 dark:bg-red-950/30' : 'text-amber-600 bg-amber-50 dark:bg-amber-950/30'

export default function BackendMyBookings() {
  const toast = useGlobalToast()
  const [bookings, setBookings] = useState([])
  const [rides, setRides] = useState([])
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [b, r, x] = await Promise.all([bookingApi.list(0, 50), rideApi.list(0, 50), rentalApi.list(0, 50)])
      setBookings(b?.content || []); setRides(r?.content || []); setRentals(x?.content || [])
    } catch (e) { setError(e.message || 'Unable to load bookings.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const cancel = async id => {
    try { await bookingApi.transition(id, 'CANCELLED'); toast('Booking cancelled.', 'success'); await load() }
    catch (e) { toast(e.message || 'Unable to cancel booking.', 'error') }
  }

  const detailByBooking = new Map([...rides.map(r => [r.bookingId, { kind: 'Ride', ...r }]), ...rentals.map(r => [r.bookingId, { kind: 'Rental', ...r }])])
  const rows = bookings.map(b => ({ ...b, ...(detailByBooking.get(b.id) || {}) }))

  return <div className="page-bg min-h-screen px-4 py-8"><div className="max-w-5xl mx-auto"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-widest text-accent">Backend Source of Truth</p><h1 className="font-heading text-3xl font-bold text-slate-900 dark:text-white">My Bookings</h1><p className="text-sm text-slate-500 mt-2">Bookings, ride history and rentals are loaded from the EasyRide API.</p></div>{loading ? <div className="card p-10 text-center bg-white dark:bg-slate-900 rounded-2xl">Loading your bookings…</div> : error ? <div className="card p-6 bg-white dark:bg-slate-900 rounded-2xl"><p className="text-red-500">{error}</p><button className="btn-primary mt-4" onClick={load}>Retry</button></div> : rows.length === 0 ? <div className="card p-10 text-center bg-white dark:bg-slate-900 rounded-2xl"><h2 className="font-bold text-lg text-slate-900 dark:text-white">No bookings yet</h2><p className="text-sm text-slate-500 mt-2">Your completed and active rides will appear here.</p></div> : <div className="space-y-4">{rows.map(row => <article key={row.id} className="card p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"><div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4"><div><div className="flex items-center gap-2"><h2 className="font-bold text-slate-900 dark:text-white">{row.kind || row.type || 'Booking'}</h2><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${statusClass(row.status)}`}>{row.status}</span></div><p className="text-xs text-slate-500 mt-1">Booking #{row.id} · {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}</p></div><p className="text-xl font-bold text-accent">₹{Number(row.totalPrice || row.fare || row.price || 0).toLocaleString('en-IN')}</p></div>{row.kind === 'Ride' ? <div className="grid md:grid-cols-3 gap-3 mt-4 text-sm"><p><span className="text-slate-400 block text-xs">From</span>{row.pickup}</p><p><span className="text-slate-400 block text-xs">To</span>{row.destination}</p><p><span className="text-slate-400 block text-xs">Distance</span>{row.distanceKm} km · {row.durationMinutes} min</p></div> : row.kind === 'Rental' ? <div className="grid md:grid-cols-3 gap-3 mt-4 text-sm"><p><span className="text-slate-400 block text-xs">Start</span>{new Date(row.startDate).toLocaleString()}</p><p><span className="text-slate-400 block text-xs">End</span>{new Date(row.endDate).toLocaleString()}</p><p><span className="text-slate-400 block text-xs">Duration</span>{row.duration} {row.rateType === 'HOURLY' ? 'hours' : 'days'}</p></div> : <p className="text-sm text-slate-500 mt-4">Vehicle #{row.vehicleId}</p>}{['PENDING','CONFIRMED'].includes(row.status) && <button className="btn-secondary mt-5" onClick={() => cancel(row.id)}>Cancel Booking</button>}</article>)}</div>}</div></div>
}
