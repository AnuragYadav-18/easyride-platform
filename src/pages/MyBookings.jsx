import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Key, Copy, Check, X, Calendar, MapPin, Clock, Search, Filter } from 'lucide-react'
import Receipt from '../components/shared/Receipt'
import { useApp } from '../context/AppContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGlobalToast } from '../App'
import { useAuth } from '../context/AuthContext'

export default function MyBookings() {
  useDocumentTitle('My Bookings — EasyRide')
  const navigate = useNavigate()
  const toast    = useGlobalToast()
  const { bookings=[], rideHistory=[], cancelBooking } = useApp()

  const [filter,    setFilter]   = useState('All')
  const [receipt,   setReceipt]  = useState(null)
  const [canceling, setCanceling]= useState(null)
  const [copied,    setCopied]   = useState(null)
  const [search,    setSearch]   = useState('')

  const { currentUser } = useAuth()

  const myBookings = bookings.filter(b => b.userId === currentUser?.id)
  const myRides = (rideHistory||[]).filter(r => r.userId === currentUser?.id)

  const all = [
    ...myBookings.map(b => ({...b, type:'Rental'})),
    ...myRides.map(r => ({...r, type:'Ride'})),
  ]
  .sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt))
  .filter(b => filter==='All' || b.type===filter)
  .filter(b => !search || (b.id+b.vehicle+b.category+b.from+b.to).toLowerCase().includes(search.toLowerCase()))

  const copyId = id => {
    navigator.clipboard.writeText(id).catch(()=>{})
    setCopied(id)
    toast?.('Booking ID copied!','success')
    setTimeout(()=>setCopied(null), 2000)
  }

  const canCancel = b => {
    if (b.status==='Cancelled'||b.type==='Ride') return false
    if (!b.pickupDate) return false
    return (new Date(b.pickupDate)-new Date())/36e5 > 24
  }

  const statusBadge = s =>
    s==='Cancelled' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
    s==='Completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
    s==='Approved'  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
    s==='Pending'   ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
    'bg-blue-100 dark:bg-blue-900/30 text-accent dark:text-blue-400'

  const totalRentals = myBookings.length
  const totalRides   = myRides.length

  return (
    <div className="page-bg py-8">
      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">My Bookings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {totalRides} ride{totalRides!==1?'s':''} · {totalRentals} rental{totalRentals!==1?'s':''}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by ID, vehicle, location…"
              className="input-field pl-9"/>
          </div>
          {/* Filter pills */}
          <div className="flex gap-2 shrink-0">
            {['All','Ride','Rental'].map(f => (
              <button key={f} onClick={()=>setFilter(f)}
                className={`px-4 py-2.5 text-sm font-medium rounded-xl border transition-all ${
                  filter===f
                    ? 'bg-accent text-white border-accent'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-accent hover:text-accent'
                }`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {all.length === 0 ? (
          <div className="card p-12 sm:p-16 text-center">
            <div className="text-5xl mb-4">{search ? '🔍' : '📋'}</div>
            <h3 className="font-heading font-semibold text-lg text-slate-900 dark:text-white mb-2">
              {search ? 'No results found' : 'No bookings yet'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              {search
                ? `No bookings match "${search}". Try a different search.`
                : 'Book your first ride or rental to see it here.'}
            </p>
            {!search && (
              <div className="flex gap-3 justify-center">
                <button onClick={()=>navigate('/ride')}   className="btn-primary">Book a Ride</button>
                <button onClick={()=>navigate('/rental')} className="btn-secondary">Rent a Car</button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {all.map(b => (
              <div key={b.id} className="card p-4 sm:p-5 hover:shadow-card-hover transition-shadow duration-200">
                <div className="flex items-start gap-4">

                  {/* Icon */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    b.type==='Ride'
                      ? 'bg-blue-100 dark:bg-blue-900/30'
                      : 'bg-purple-100 dark:bg-purple-900/30'
                  }`}>
                    {b.type==='Ride'
                      ? <Car size={18} className="text-accent"/>
                      : <Key size={18} className="text-purple-600"/>}
                  </div>

                  {/* Main content */}
                  <div className="flex-1 min-w-0">
                    {/* Badges row */}
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className={`badge ${b.type==='Ride' ? 'bg-blue-100 dark:bg-blue-900/30 text-accent' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-600'}`}>
                        {b.type}
                      </span>
                      <span className={`badge ${statusBadge(b.status||'Confirmed')}`}>
                        {b.status||'Confirmed'}
                      </span>
                    </div>

                    {/* Vehicle / category */}
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {b.vehicle || b.category || 'EasyRide Booking'}
                    </p>

                    {/* ID row */}
                    <div className="flex items-center gap-1 mt-0.5">
                      <p className="text-xs text-slate-400 font-mono truncate max-w-[160px]">{b.id}</p>
                      <button onClick={()=>copyId(b.id)} className="text-slate-400 hover:text-accent transition-colors p-0.5" title="Copy ID">
                        {copied===b.id ? <Check size={11} className="text-green-500"/> : <Copy size={11}/>}
                      </button>
                    </div>

                    {/* Location info */}
                    {b.from && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                        <MapPin size={10} className="shrink-0"/>
                        <span className="truncate">{b.from} → {b.to}</span>
                      </p>
                    )}
                    {b.pickupDate && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                        <Calendar size={10} className="shrink-0"/>
                        {b.pickupDate} → {b.returnDate}
                        <span className="text-slate-400">({b.days}d)</span>
                      </p>
                    )}
                    {b.driver && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                        <span>👤</span>{b.driver}
                      </p>
                    )}
                  </div>

                  {/* Right side — amount + actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <p className="font-heading font-bold text-base text-slate-900 dark:text-white">
                      ₹{(b.total||b.fare||0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(b.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={()=>setReceipt(b)}
                        className="text-xs px-3 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:border-accent hover:text-accent transition-all">
                        Receipt
                      </button>
                      {canCancel(b) && (
                        <button
                          onClick={()=>setCanceling(b.id)}
                          className="text-xs px-3 py-1.5 border border-red-200 dark:border-red-800 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Receipt modal */}
      {receipt && <Receipt booking={receipt} onClose={()=>setReceipt(null)}/>}

      {/* Cancel confirmation */}
      {canceling && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4" onClick={()=>setCanceling(null)}>
          <div className="card p-6 w-full max-w-sm animate-fade-up" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-base text-slate-900 dark:text-white">Cancel Booking?</h3>
              <button onClick={()=>setCanceling(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18}/>
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              This action cannot be undone. Bookings are only cancellable up to 24 hours before pickup.
            </p>
            <div className="flex gap-3">
              <button onClick={()=>setCanceling(null)} className="btn-secondary flex-1">Keep Booking</button>
              <button
                onClick={()=>{cancelBooking(canceling);setCanceling(null);toast?.('Booking cancelled.','success')}}
                className="flex-1 bg-red-500 text-white font-semibold text-sm py-2.5 rounded-xl hover:bg-red-600 transition-colors">
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
