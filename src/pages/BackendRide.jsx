import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Car, Loader2, CheckCircle2 } from 'lucide-react'
import { vehicleApi } from '../services/vehicleApi'
import { rideApi } from '../services/rideApi'
import { useGlobalToast } from '../App'

const haversine = (a, b) => {
  const R = 6371
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLon = (b.lon - a.lon) * Math.PI / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

async function geocode(value) {
  const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&limit=1&countrycodes=in`, { headers: { 'Accept-Language': 'en' } })
  if (!response.ok) throw new Error('Location search failed')
  const data = await response.json()
  if (!data[0]) throw new Error(`Location not found: ${value}`)
  return { lat: Number(data[0].lat), lon: Number(data[0].lon) }
}

async function routeDistance(from, to) {
  try {
    const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`)
    const data = await response.json()
    if (data.routes?.[0]) return { km: Math.max(1, Math.round(data.routes[0].distance / 100) / 10), minutes: Math.max(1, Math.round(data.routes[0].duration / 60)) }
  } catch { /* fallback below */ }
  const km = Math.max(1, Math.round(haversine(from, to) * 1.3 * 10) / 10)
  return { km, minutes: Math.max(1, Math.round(km * 3.2)) }
}

export default function BackendRide() {
  const toast = useGlobalToast()
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [vehicleId, setVehicleId] = useState('')
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
  const [ride, setRide] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    vehicleApi.list().then(items => setVehicles(items.filter(v => String(v.vehicleType || '').toUpperCase() === 'RIDE' && v.available)))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const selected = useMemo(() => vehicles.find(v => String(v.id) === String(vehicleId)), [vehicles, vehicleId])

  const requestRide = async (event) => {
    event.preventDefault()
    if (!selected || !pickup.trim() || !destination.trim()) return setError('Select a vehicle and enter both locations.')
    if (pickup.trim().toLowerCase() === destination.trim().toLowerCase()) return setError('Pickup and destination must be different.')
    setSubmitting(true); setError('')
    try {
      const [from, to] = await Promise.all([geocode(pickup.trim()), geocode(destination.trim())])
      const route = await routeDistance(from, to)
      const created = await rideApi.request({ vehicleId: selected.id, pickup: pickup.trim(), destination: destination.trim(), distanceKm: route.km, durationMinutes: route.minutes })
      setRide({ ...created, vehicleName: selected.name, route })
      toast('Ride requested successfully.', 'success')
    } catch (e) {
      setError(e.message || 'Unable to request the ride.')
    } finally { setSubmitting(false) }
  }

  if (ride) return <div className="page-bg min-h-screen px-4 py-10"><div className="max-w-xl mx-auto card p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"><CheckCircle2 className="mx-auto text-green-500" size={52}/><h1 className="text-center font-heading text-2xl font-bold mt-4 text-slate-900 dark:text-white">Ride Requested</h1><p className="text-center text-sm text-slate-500 mt-2">Your booking is now managed by the EasyRide backend.</p><div className="mt-6 space-y-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-sm"><p><b>Vehicle:</b> {ride.vehicleName}</p><p><b>From:</b> {ride.pickup}</p><p><b>To:</b> {ride.destination}</p><p><b>Distance:</b> {ride.distanceKm} km · {ride.durationMinutes} min</p><p><b>Fare:</b> ₹{Number(ride.fare).toLocaleString('en-IN')}</p><p><b>Status:</b> {ride.status}</p></div><div className="flex gap-3 mt-5"><button className="btn-primary flex-1" onClick={() => navigate('/my-bookings')}>My Bookings</button><button className="btn-secondary flex-1" onClick={() => setRide(null)}>Book Another</button></div></div></div>

  return <div className="page-bg min-h-screen px-4 py-8"><div className="max-w-3xl mx-auto"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-widest text-accent">Backend Booking</p><h1 className="font-heading text-3xl font-bold text-slate-900 dark:text-white mt-1">Book a Ride</h1><p className="text-sm text-slate-500 mt-2">Vehicle availability and final fare are validated server-side.</p></div><form onSubmit={requestRide} className="card p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5"><label className="block"><span className="label">Vehicle</span>{loading ? <div className="text-sm text-slate-500 flex gap-2 items-center"><Loader2 className="animate-spin" size={16}/>Loading available vehicles…</div> : <select className="input w-full" value={vehicleId} onChange={e => setVehicleId(e.target.value)}><option value="">Select an available ride vehicle</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} · {v.category} · {v.seats} seats</option>)}</select>}</label><div className="grid md:grid-cols-2 gap-4"><label><span className="label">Pickup</span><div className="relative"><MapPin size={16} className="absolute left-3 top-3 text-slate-400"/><input className="input w-full pl-9" value={pickup} onChange={e => setPickup(e.target.value)} placeholder="e.g. Koramangala, Bengaluru"/></div></label><label><span className="label">Destination</span><div className="relative"><MapPin size={16} className="absolute left-3 top-3 text-slate-400"/><input className="input w-full pl-9" value={destination} onChange={e => setDestination(e.target.value)} placeholder="e.g. Indiranagar, Bengaluru"/></div></label></div>{selected && <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-4 text-sm flex items-start gap-3"><Car size={18} className="text-accent mt-0.5"/><div><b>{selected.name}</b><p className="text-slate-500 mt-1">{selected.category} · {selected.fuel} · {selected.transmission}</p></div></div>}{error && <p className="text-sm text-red-500">{error}</p>}<button disabled={submitting || loading} className="btn-primary w-full flex justify-center items-center gap-2" type="submit">{submitting && <Loader2 className="animate-spin" size={17}/>}Request Ride</button></form></div></div>
}
