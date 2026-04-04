import { useState, useRef, useEffect, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Car, Check, AlertCircle, Zap, Star, Share2, Phone, Navigation, MapPin, ShieldCheck, Lock, Wallet, IndianRupee, Banknote, CreditCard } from 'lucide-react'
import { RIDE_CATEGORIES, calcAllFares, getSurge } from '../services/pricingService'
import { DRIVERS } from '../constants'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGlobalToast } from '../App'
import LocationPickerPair from '../components/shared/LocationPicker'
import CustomSelect from '../components/shared/CustomSelect'

const RideMap = lazy(() => import('../components/shared/RideMap'))
const Receipt = lazy(() => import('../components/shared/Receipt'))


const LIFECYCLE = ['Searching', 'Driver Assigned', 'Driver En Route', 'Verify OTP', 'Ride In Progress', 'Completed']
const PAYMENT_METHODS = [
  { key: 'cash', label: 'Cash', icon: Banknote, desc: 'Pay with cash after ride' },
  { key: 'upi', label: 'UPI', icon: IndianRupee, desc: 'GPay, PhonePe, Paytm' },
  { key: 'wallet', label: 'EasyRide Wallet', icon: Wallet, desc: 'Balance: ₹500.00' },
]
const WAIT      = { mini: 3, sedan: 5, suv: 7, premium: 10 }

function PanelLoader({ label }) {
  return (
    <div className="flex min-h-[180px] items-center justify-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
      <span className="w-4 h-4 border-2 border-slate-300 border-t-accent rounded-full animate-spin" />
      {label}
    </div>
  )
}

// Haversine formula — real distance between two GPS points
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

/**
 * Fetch real road distance & duration from OSRM.
 */
async function fetchRealDistance(from, to) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`
    const r = await fetch(url)
    const data = await r.json()
    if (data.routes && data.routes[0]) {
      return {
        km: Math.round(data.routes[0].distance / 100) / 10, // meters → km, 1 decimal
        min: Math.round(data.routes[0].duration / 60),       // seconds → minutes
      }
    }
  } catch {}
  return null
}

export default function Ride() {
  useDocumentTitle('Book a Ride — EasyRide')
  const navigate    = useNavigate()
  const toast       = useGlobalToast()
  const { addRide, rateRide } = useApp()
  const { currentUser }       = useAuth()
  const iRef = useRef(null)
  const fRef = useRef(null)

  const [from,     setFrom]    = useState('')
  const [to,       setTo]      = useState('')
  const [fromCoords, setFromC] = useState(null)   // { lat, lon }
  const [toCoords,   setToC]   = useState(null)   // { lat, lon }
  // Map: track city+area separately for the map markers
  const [fromCity, setFromCity] = useState('')
  const [fromArea, setFromArea] = useState('')
  const [toCity,   setToCity]   = useState('')
  const [toArea,   setToArea]   = useState('')
  const [selCat,   setSelCat]  = useState('sedan')
  const [fares,    setFares]   = useState(null)
  const [dist,     setDist]    = useState(null)
  const [status,   setStatus]  = useState(null)
  const [rideId,   setRideId]  = useState(null)
  const [rideData, setRideData]= useState(null)
  const [err,      setErr]     = useState('')
  const [loading,  setLoading] = useState(false)
  const [driver]               = useState(() => DRIVERS[Math.floor(Math.random() * DRIVERS.length)])
  const [fareTick, setTick]    = useState(0)
  const [rating,   setRating]  = useState(0)
  const [review,   setReview]  = useState('')
  const [rated,    setRated]   = useState(false)
  const [showReceipt, setShowR]= useState(false)
  // OTP verification state
  const [otp,      setOtp]     = useState('')
  const [otpCode,  setOtpCode] = useState('')
  const [otpInput, setOtpInput]= useState('')
  const [otpErr,   setOtpErr]  = useState('')
  const [otpVerified, setOtpVerified] = useState(false)
  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paymentDone, setPaymentDone] = useState(false)

  useEffect(() => () => { clearInterval(iRef.current); clearInterval(fRef.current) }, [])

  // Auto-estimate fare when both locations are selected with coordinates
  useEffect(() => {
    if (fromCoords && toCoords && from && to && !fares && !loading) {
      estimateFareAuto()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromCoords, toCoords])

  const estimateFareAuto = async () => {
    if (!from || !to || from === to) return
    setErr(''); setLoading(true)
    try {
      const fc = fromCoords, tc = toCoords
      if (fc && tc) {
        const realDist = await fetchRealDistance(fc, tc)
        let km, min
        if (realDist && realDist.km > 0) {
          km = realDist.km; min = realDist.min
        } else {
          const straight = haversine(fc.lat, fc.lon, tc.lat, tc.lon)
          km = Math.round(straight * 1.3 * 10) / 10; min = Math.round(km * 3.2)
        }
        if (km < 1) km = 1
        setDist({ km, min }); setFares(calcAllFares(km))
      }
    } catch {}
    setLoading(false)
  }

  const surge = getSurge()

  const notify = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted')
      new Notification(title, { body, icon: '/logo.png' })
  }

  // Geocode location text → lat/lng (fallback if user types manually)
  const geocode = async (query) => {
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const d = await r.json()
      if (d[0]) return { lat: parseFloat(d[0].lat), lon: parseFloat(d[0].lon) }
    } catch {}
    return null
  }

  const estimateFare = async () => {
    if (!from || !to)  { setErr('Please select both pickup and drop locations.'); return }
    if (from === to)   { setErr('Pickup and drop location cannot be the same.'); return }
    setErr(''); setLoading(true)
    try {
      // Get real coordinates (from search selection, or geocode as fallback)
      const [fc, tc] = await Promise.all([
        fromCoords || geocode(from),
        toCoords   || geocode(to),
      ])

      // Store resolved coords for map
      if (fc && !fromCoords) setFromC(fc)
      if (tc && !toCoords) setToC(tc)

      let km, min
      if (fc && tc) {
        // Try OSRM for real road distance
        const realDist = await fetchRealDistance(fc, tc)
        if (realDist && realDist.km > 0) {
          km = realDist.km
          min = realDist.min
        } else {
          // Fallback to haversine × 1.3
          const straight = haversine(fc.lat, fc.lon, tc.lat, tc.lon)
          km  = Math.round(straight * 1.3 * 10) / 10
          min = Math.round(km * 3.2)
        }
        if (km < 1) km = 1
      } else {
        // Fallback random
        km  = Math.round((Math.random() * 20 + 5) * 10) / 10
        min = Math.round(km * 3)
      }

      setDist({ km, min })
      setFares(calcAllFares(km))
    } catch {
      const km  = Math.round((Math.random() * 20 + 5) * 10) / 10
      const min = Math.round(km * 3)
      setDist({ km, min })
      setFares(calcAllFares(km))
    }
    setLoading(false)
  }

  const confirmRide = () => {
    const fare = fares.find(f => f.key === selCat)
    const rd = {
      from, to,
      category:    fare.label,
      distanceKm:  dist.km,
      durationMin: dist.min,
      fare:        fare.fare,
      total:       fare.fare,
      driver:      driver.name,
      driverPlate: driver.plate,
      customerName:currentUser?.name || '',
      phone:       currentUser?.phone || '',
      email:       currentUser?.email || '',
      userId:      currentUser?.id || 'guest',
      type:        'Ride',
    }
    // Generate 4-digit OTP
    const code = String(Math.floor(1000 + Math.random() * 9000))
    setOtpCode(code)
    setOtpInput('')
    setOtpErr('')
    setOtpVerified(false)
    setRideData(rd)
    setStatus(0)
    notify('EasyRide', 'Searching for a driver near you…')

    let step = 0
    iRef.current = setInterval(() => {
      step++
      setStatus(step)
      if (step === 1) notify('Driver Assigned', `${driver.name} is on the way · ${driver.plate}`)
      if (step === 2) notify('Driver Arriving', `${driver.name} is arriving at your pickup`)
      // Step 3 = Verify OTP → PAUSE here, user must enter OTP
      if (step === 3) {
        clearInterval(iRef.current)
        notify('Driver Arrived', `Share OTP ${code} with ${driver.name} to start ride`)
        toast(`Your ride OTP is ${code}. Share it with your driver.`, 'info', 8000)
      }
    }, 2500)
  }

  // After OTP is verified, continue the ride
  const verifyOtp = () => {
    if (otpInput.trim() === otpCode) {
      setOtpVerified(true)
      setOtpErr('')
      toast('OTP verified! Ride started 🚀', 'success')
      notify('Ride Started', 'Have a safe journey!')
      setStatus(4) // Ride Started

      const fare = fares.find(f => f.key === selCat)
      // Start live fare ticker
      let cur = 0; const target = fare.fare; const inc = target / 60
      fRef.current = setInterval(() => {
        cur = Math.min(cur + inc, target)
        setTick(Math.round(cur))
        if (cur >= target) clearInterval(fRef.current)
      }, 80)

      // Auto-complete ride after a delay
      iRef.current = setTimeout(() => {
        clearInterval(fRef.current)
        setStatus(5) // Completed
        const id = addRide(rideData)
        setRideId(id)
        notify('Ride Completed', `₹${fare.fare.toLocaleString('en-IN')} · Thank you!`)
        toast('Ride completed! Please rate your experience. ⭐', 'success')
      }, 5000)
    } else {
      setOtpErr('Incorrect OTP. Please try again.')
    }
  }

  const handleRate = () => {
    if (!rating) { toast('Please select a star rating', 'warning'); return }
    rateRide(rideId, rating, review)
    setRated(true)
    toast('Thank you for your feedback! 🙏', 'success')
  }

  const handleShare = async () => {
    const fare = fares?.find(f=>f.key===selCat)?.fare || rideData?.fare || '';
    const text = `🚕 *EasyRide Trip Details*\n\n📍 *From:* ${from}\n🏁 *To:* ${to}\n👤 *Driver:* ${driver.name} (${driver.plate})\n💸 *Fare:* ₹${fare}\n\nBook your instant ride now:`;
    const url = window.location.origin;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My EasyRide Trip', text, url });
        return;
      } catch {}
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(`${text}\n${url}`);
      toast('Trip details copied!', 'info');
    } catch {
      toast('Share is not available on this device.', 'warning');
    }
  }

  const reset = () => {
    clearInterval(iRef.current); clearInterval(fRef.current)
    clearTimeout(iRef.current)
    setStatus(null); setFares(null); setDist(null)
    setFrom(''); setTo(''); setFromC(null); setToC(null)
    setFromCity(''); setFromArea(''); setToCity(''); setToArea('')
    setErr(''); setTick(0); setRating(0); setReview(''); setRated(false)
    setRideData(null); setRideId(null)
    setOtpCode(''); setOtpInput(''); setOtpErr(''); setOtpVerified(false)
    setPaymentMethod('cash'); setPaymentDone(false)
  }

  // ── Active ride screen ────────────────────────────────────────────────────
  if (status !== null) {
    const fare      = fares?.find(f => f.key === selCat)
    const isDone    = status === LIFECYCLE.length - 1
    const isOtpStep = status === 3
    const isRiding  = status === 4
    const savedRide = rideId && rideData ? { ...rideData, id: rideId, status: 'Completed', createdAt: new Date().toISOString() } : null

    return (
      <div className="page-bg py-6 flex items-center justify-center min-h-[calc(100vh-64px)] overflow-hidden">
        <div className="w-full max-w-[380px] px-4">
          <div className="card shadow-2xl rounded-2xl p-5 relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            
            {/* Header: Status */}
            <div className="text-center mb-5">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner ${isDone ? 'bg-green-500 text-white shadow-green-500/30' : isOtpStep ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' : 'bg-blue-100 dark:bg-blue-900/30 text-accent'}`}>
                {isDone ? <Check size={26}/> : isOtpStep ? <Lock size={26}/> : <Car size={26} className="animate-bounce"/>}
              </div>
              <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
                {isDone ? 'Ride Completed!' : LIFECYCLE[status]}
              </h2>
              
              {!isDone && status >= 1 && (
                <div className="mt-1 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{driver.name}</span> • <span>{driver.plate}</span> • <span>⭐ {driver.rating}</span>
                </div>
              )}
            </div>

            {/* Progress Bar (Hidden when done to save space) */}
            {!isDone && (
              <div className="flex items-center mb-5 px-3">
                {LIFECYCLE.map((step, i) => (
                  <div key={step} className="flex items-center flex-1">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[9px] font-bold shrink-0 transition-colors ${
                      i < status  ? 'bg-accent border-accent text-white' :
                      i === status? 'bg-accent border-accent text-white scale-110 shadow-sm' :
                      'border-slate-200 dark:border-slate-700 text-transparent'
                    }`}>
                      {i < status ? <Check size={10}/> : ''}
                    </div>
                    {i < LIFECYCLE.length-1 && (
                      <div className={`h-1 flex-1 transition-colors ${i < status ? 'bg-accent' : 'bg-slate-100 dark:bg-slate-800'}`}/>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Live Map (Only for active rides) */}
            {status >= 1 && !isDone && fromCoords && (
              <div className="rounded-xl overflow-hidden mb-4 border border-slate-100 dark:border-slate-700/60 relative">
                 <div className="absolute top-1.5 left-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2 py-0.5 rounded text-[10px] font-bold text-green-600 shadow-sm flex items-center gap-1.5 z-10">
                   <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> Live tracking
                 </div>
                 <iframe
                    title="Route Map"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${fromCoords.lon-0.02},${fromCoords.lat-0.02},${fromCoords.lon+0.02},${fromCoords.lat+0.02}&layer=mapnik&marker=${fromCoords.lat},${fromCoords.lon}`}
                    className="w-full h-24 pointer-events-none"
                    loading="lazy"
                    style={{ border: 'none' }}
                  />
              </div>
            )}

            {/* Compact Trip Details Box */}
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-xl p-3.5 mb-5">
              <div className="flex items-center gap-3 mb-2.5">
                 <div className="flex flex-col items-center py-1">
                    <div className="w-2 h-2 rounded-full bg-accent"/>
                    <div className="w-0.5 h-5 bg-slate-200 dark:bg-slate-600 my-0.5"/>
                    <div className="w-2 h-2 rounded-sm bg-slate-800 dark:bg-slate-300"/>
                 </div>
                 <div className="flex-1 min-w-0 flex flex-col justify-between h-[34px]">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate leading-none">{from}</p>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate leading-none">{to}</p>
                 </div>
              </div>
              
              <div className="flex justify-between items-end border-t border-slate-200 dark:border-slate-700/80 mt-2.5 pt-2.5">
                 <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Distance</p>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{dist?.km} km</p>
                 </div>
                 <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Duration</p>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">~{dist?.min} min</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{isRiding ? 'Live Fare' : 'Total Fare'}</p>
                    <p className="text-lg font-bold text-accent leading-none mt-0.5">₹{(isRiding ? fareTick : fare?.fare)?.toLocaleString('en-IN')}</p>
                 </div>
              </div>
            </div>

            {/* Dynamic Content area */}
            {isDone && !paymentDone ? (
              /* ── Payment Selection Screen ── */
              <div className="animate-fade-up">
                <div className="bg-green-50 dark:bg-green-900/15 border border-green-200 dark:border-green-700/40 rounded-xl p-4 mb-4 text-center">
                  <p className="text-lg font-bold text-slate-900 dark:text-white">₹{fare?.fare?.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-green-600 dark:text-green-400 font-medium mt-0.5">Total fare for {dist?.km} km ride</p>
                </div>

                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">Select Payment Method</p>
                <div className="space-y-2 mb-4">
                  {PAYMENT_METHODS.map(pm => (
                    <label key={pm.key}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === pm.key
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/15'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}>
                      <input type="radio" name="payment" value={pm.key}
                        checked={paymentMethod === pm.key}
                        onChange={() => setPaymentMethod(pm.key)}
                        className="accent-green-500 shrink-0"
                      />
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        paymentMethod === pm.key ? 'bg-green-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}>
                        <pm.icon size={18}/>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{pm.label}</p>
                        <p className="text-[11px] text-slate-400">{pm.desc}</p>
                      </div>
                      {paymentMethod === pm.key && <Check size={16} className="text-green-500 shrink-0"/>}
                    </label>
                  ))}
                </div>

                <button
                  onClick={() => { setPaymentDone(true); toast(`Payment via ${PAYMENT_METHODS.find(p=>p.key===paymentMethod)?.label} confirmed! ✅`, 'success') }}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold text-sm rounded-xl py-3 flex items-center justify-center gap-2 transition-colors shadow-md shadow-green-500/20"
                >
                  <CreditCard size={16}/> Pay ₹{fare?.fare?.toLocaleString('en-IN')}
                </button>
              </div>
            ) : isDone && paymentDone ? (
              /* ── Rating & Receipt Screen ── */
              <div className="animate-fade-up">
                {/* Payment confirmed badge */}
                <div className="flex items-center justify-center gap-2 mb-4 py-2 bg-green-50 dark:bg-green-900/15 rounded-lg border border-green-200 dark:border-green-700/40">
                  <Check size={14} className="text-green-500"/>
                  <span className="text-xs font-bold text-green-700 dark:text-green-400">Paid ₹{fare?.fare?.toLocaleString('en-IN')} via {PAYMENT_METHODS.find(p=>p.key===paymentMethod)?.label}</span>
                </div>

                {/* Rating */}
                <div className="text-center mb-5 border-yellow-100 dark:border-yellow-900/30 bg-yellow-50/50 dark:bg-yellow-900/10 rounded-xl py-3 border">
                   {!rated ? (
                     <>
                       <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-2">How was your ride with {driver.name}?</p>
                       <div className="flex justify-center gap-2.5">
                         {[1,2,3,4,5].map(s => (
                           <button key={s} onClick={() => { setRating(s); rateRide(rideId, s, review); setRated(true); toast('Feedback submitted!', 'success') }} className="transition-transform hover:scale-125 focus:outline-none focus:ring-0">
                             <Star size={24} className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'}/>
                           </button>
                         ))}
                       </div>
                     </>
                   ) : (
                     <div className="inline-flex items-center gap-1.5 px-3 py-1 text-green-700 dark:text-green-400 text-xs font-bold">
                       <Check size={14}/> Rated {rating} Stars
                     </div>
                   )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                   {savedRide && (
                     <button onClick={() => setShowR(true)} className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition text-xs font-bold shadow-sm">
                       🧾 Receipt
                     </button>
                   )}
                   <button onClick={handleShare} className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition text-xs font-bold shadow-sm">
                     <Share2 size={14}/> Share
                   </button>
                   <button onClick={reset} className="flex-[1.2] h-10 rounded-lg bg-accent text-white flex items-center justify-center gap-1.5 transition hover:bg-accent-hover shadow-md shadow-accent/20 text-xs font-bold">
                     Book New
                   </button>
                </div>
              </div>
            ) : isOtpStep ? (
              <div className="animate-fade-up">
                {/* OTP Verification UI */}
                <div className="bg-amber-50 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-700/40 rounded-xl p-4 mb-4">
                  <div className="text-center mb-3">
                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">Driver has arrived at your pickup</p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">Share this OTP with your driver to start the ride</p>
                  </div>
                  {/* Display OTP */}
                  <div className="flex justify-center gap-2 mb-4">
                    {otpCode.split('').map((digit, i) => (
                      <div key={i} className="w-11 h-13 rounded-lg bg-white dark:bg-slate-800 border-2 border-amber-300 dark:border-amber-600 flex items-center justify-center shadow-sm">
                        <span className="text-xl font-bold text-amber-700 dark:text-amber-300">{digit}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-center text-[10px] text-amber-500 dark:text-amber-500 font-medium">🔒 Do not share OTP with anyone other than your driver</p>
                </div>

                {/* OTP Input */}
                <div className="mb-3">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5 block">Enter OTP to confirm pickup</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={otpInput}
                    onChange={e => { setOtpInput(e.target.value.replace(/[^0-9]/g, '')); setOtpErr('') }}
                    onKeyDown={e => e.key === 'Enter' && otpInput.length === 4 && verifyOtp()}
                    placeholder="Enter 4-digit OTP"
                    className="w-full text-center text-lg font-bold tracking-[0.5em] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition placeholder:tracking-normal placeholder:text-sm placeholder:font-normal"
                  />
                  {otpErr && (
                    <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><AlertCircle size={12}/>{otpErr}</p>
                  )}
                </div>

                <button
                  onClick={verifyOtp}
                  disabled={otpInput.length !== 4}
                  className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl py-3 flex items-center justify-center gap-2 transition-colors shadow-md shadow-amber-500/20"
                >
                  <ShieldCheck size={16}/> Verify OTP & Start Ride
                </button>

                {/* Driver Actions */}
                <div className="flex gap-2 mt-3">
                   <a href={`tel:${driver.phone}`} className="flex-1 h-9 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 flex items-center justify-center gap-1.5 transition text-[11px] font-bold">
                     <Phone size={13}/> Call Driver
                   </a>
                   <div className="flex-1 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-accent flex items-center justify-center gap-1.5 text-[11px] font-bold cursor-default">
                     🛡 SOS: 112
                   </div>
                </div>
              </div>
            ) : (
              <div className="animate-fade-up">
                {/* Mini Driver Actions */}
                {status >= 1 && (
                  <div className="flex gap-2 mb-3">
                     <a href={`tel:${driver.phone}`} className="flex-1 h-9 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 flex items-center justify-center gap-1.5 transition text-[11px] font-bold">
                       <Phone size={13}/> Call Driver
                     </a>
                     <div className="flex-1 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-accent flex items-center justify-center gap-1.5 text-[11px] font-bold cursor-default">
                       🛡 SOS: 112
                     </div>
                  </div>
                )}
                <p className="text-center text-[10px] text-slate-400 font-medium animate-pulse">
                  {isRiding ? '🛣️ Ride in progress — heading to your destination…' : 'System tracking live status…'}
                </p>
              </div>
            )}

          </div>
        </div>

        {showReceipt && savedRide && (
          <Suspense fallback={null}>
            <Receipt booking={savedRide} onClose={() => setShowR(false)}/>
          </Suspense>
        )}
      </div>
    )
  }

  // ── Booking form ──────────────────────────────────────────────────────────
  return (
    <div className="page-bg min-h-screen pb-12">
      <div className="max-w-site mx-auto px-4 lg:px-8 py-8">

        {/* Page header */}
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white">Book a Ride</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Select state, city, pickup and drop location to get instant fare.</p>
        </div>

        {/* Main 2-column grid: form (left 45%) + map (right 55%) */}
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">

          {/* ── LEFT: Form column ── */}
          <div className="space-y-6">

            {/* Trip Details card */}
            <div className="card">

              {/* Card header */}
              <div className="px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-700/60">
                <h2 className="font-heading font-semibold text-[15px] text-slate-900 dark:text-white">Where are you going?</h2>
                <p className="text-xs text-slate-400 mt-0.5">Choose state and city, then search areas, hospitals, temples, stations, or landmarks</p>
              </div>

              {/* Location pickers */}
              <div className="px-5 py-4">
                <LocationPickerPair
                  from={from} to={to}
                  onFrom={(v) => { setFrom(v); setErr(''); setFares(null) }}
                  onTo={(v)   => { setTo(v);   setErr(''); setFares(null) }}
                  onFromCoords={(c) => setFromC(c)}
                  onToCoords={(c)   => setToC(c)}
                  onFromCityArea={(c, a) => { setFromCity(c); setFromArea(a) }}
                  onToCityArea={(c, a)   => { setToCity(c);   setToArea(a) }}
                  onSwap={() => {
                    const tf=from, tfc=fromCoords, tc=fromCity, ta=fromArea
                    setFrom(to);   setFromC(toCoords); setFromCity(toCity); setFromArea(toArea)
                    setTo(tf);     setToC(tfc);        setToCity(tc);       setToArea(ta)
                    setFares(null)
                  }}
                />

                {/* Distance & Time summary — shown after fare calculated */}
                {dist && fares && (
                  <div className="mt-3 flex items-center gap-3 bg-green-50 dark:bg-green-900/15 border border-green-200 dark:border-green-800/40 rounded-xl px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">📏</span>
                      <div>
                        <p className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider">Distance</p>
                        <p className="text-sm font-bold text-green-700 dark:text-green-300">{dist.km} km</p>
                      </div>
                    </div>
                    <div className="w-px h-8 bg-green-200 dark:bg-green-700/50"/>
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">⏱️</span>
                      <div>
                        <p className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider">ETA</p>
                        <p className="text-sm font-bold text-green-700 dark:text-green-300">~{dist.min} min</p>
                      </div>
                    </div>
                    <div className="w-px h-8 bg-green-200 dark:bg-green-700/50"/>
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">🛣️</span>
                      <p className="text-[10px] text-green-600 dark:text-green-400 font-bold">Via road</p>
                    </div>
                  </div>
                )}

                {/* Loading indicator */}
                {loading && (
                  <div className="mt-3 flex items-center justify-center gap-2 text-xs text-accent font-semibold py-2">
                    <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin"/>
                    Calculating distance & fare...
                  </div>
                )}

                {err && (
                  <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mt-3">
                    <AlertCircle size={14} className="shrink-0"/>
                    {err}
                  </div>
                )}
              </div>

              {/* Get Fare button — shown only if auto-calc hasn't triggered */}
              {!fares && (
                <div className="px-5 pb-5">
                  <button
                    onClick={estimateFare}
                    disabled={loading || !from || !to}
                    className="w-full bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl py-3 flex items-center justify-center gap-2 transition-colors"
                  >
                    {loading
                      ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Calculating…</>
                      : '🔍 Get Fare Estimate'
                    }
                  </button>
                </div>
              )}
            </div>

            {/* Fare options */}
            {fares && dist && (
              <div className="card">
                <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <div>
                    <h2 className="font-heading font-semibold text-[15px] text-slate-900 dark:text-white">Choose Ride Type</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{dist.km} km &middot; ~{dist.min} min via road</p>
                  </div>
                  {surge > 1 && (
                    <span className="text-xs font-semibold bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded-md flex items-center gap-1">
                      <Zap size={11}/>Surge {surge}×
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-2">
                  {fares.map(f => (
                    <label key={f.key}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        selCat === f.key
                          ? 'border-accent bg-blue-50 dark:bg-blue-900/15'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}>
                      <input
                        type="radio" name="cat" value={f.key}
                        checked={selCat === f.key}
                        onChange={() => setSelCat(f.key)}
                        className="accent-accent shrink-0"
                      />
                      <span className="text-2xl w-8 text-center shrink-0">{f.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">{f.label}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{f.capacity} seats &middot; ~{WAIT[f.key]} min away</p>
                      </div>
                      <span className="font-bold text-base text-slate-900 dark:text-white shrink-0">₹{f.fare.toLocaleString('en-IN')}</span>
                    </label>
                  ))}
                </div>

                <div className="px-5 pb-5">
                  <button
                    onClick={confirmRide}
                    className="w-full bg-accent hover:bg-accent/90 text-white font-semibold text-sm rounded-xl py-3 transition-colors"
                  >
                    Confirm Ride &mdash; ₹{fares.find(f => f.key === selCat)?.fare.toLocaleString('en-IN')}
                  </button>
                </div>
              </div>
            )}

            {/* Pricing Guide — compact, in left column below form */}
            <div className="card px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Base Fares</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(RIDE_CATEGORIES).map(([key, cat]) => (
                  <div key={key} className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <span className="text-lg shrink-0">{cat.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{cat.label}</p>
                      <p className="text-[11px] text-slate-400">₹{cat.base}+₹{cat.perKm}/km</p>
                    </div>
                  </div>
                ))}
              </div>
              {surge > 1 && (
                <p className="mt-3 text-[11px] text-orange-600 dark:text-orange-400 font-medium">
                  ⚡ Surge pricing active (6–9 PM) — {surge}× standard rates
                </p>
              )}
            </div>
          </div>

          {/* ── RIGHT: Map column ── */}
          <div className="lg:sticky lg:top-24 space-y-4">

            {/* Map — now uses real coordinates */}
            <div className="card overflow-hidden">
              <Suspense fallback={<PanelLoader label="Loading live map..." />}>
                <RideMap
                  fromCoords={fromCoords}
                  toCoords={toCoords}
                  fromLabel={from}
                  toLabel={to}
                  fromCity={fromCity}
                  fromArea={fromArea}
                  toCity={toCity}
                  toArea={toArea}
                  className="h-[480px]"
                />
              </Suspense>
            </div>

            {/* Safety + Info row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card px-4 py-3.5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">Safety</p>
                <ul className="space-y-1.5">
                  {['GPS tracked', 'Verified drivers', 'SOS 112', '24/7 support'].map(f => (
                    <li key={f} className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Check size={10} className="text-green-500 shrink-0"/>{f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card px-4 py-3.5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">How it works</p>
                <ul className="space-y-1.5">
                  {['Search any location', 'Get real distance & fare', 'Choose ride type', 'Confirm & ride'].map((s, i) => (
                    <li key={s} className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="w-3.5 h-3.5 rounded-full bg-accent/15 text-accent text-[9px] font-bold flex items-center justify-center shrink-0">{i+1}</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
