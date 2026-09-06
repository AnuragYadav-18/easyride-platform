import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Car, CheckCircle2, Loader2 } from 'lucide-react'
import { vehicleApi } from '../services/vehicleApi'
import { rentalApi } from '../services/rentalApi'
import { useGlobalToast } from '../App'

export default function BackendRental() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useGlobalToast()
  const [vehicles, setVehicles] = useState([])
  const [vehicleId, setVehicleId] = useState(id || '')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [rateType, setRateType] = useState('DAILY')
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    vehicleApi.list().then(items => setVehicles(items.filter(v => String(v.vehicleType || '').toUpperCase() === 'RENTAL' && v.available)))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const selected = useMemo(() => vehicles.find(v => String(v.id) === String(vehicleId)), [vehicles, vehicleId])
  const duration = useMemo(() => {
    if (!startDate || !endDate) return 0
    const diff = new Date(endDate) - new Date(startDate)
    if (diff <= 0) return 0
    return rateType === 'HOURLY' ? Math.ceil(diff / 3600000) : Math.ceil(diff / 86400000)
  }, [startDate, endDate, rateType])

  const submit = async event => {
    event.preventDefault(); setError('')
    if (!selected || !startDate || !endDate) return setError('Select a vehicle and both rental dates.')
    const start = new Date(startDate).toISOString(); const end = new Date(endDate).toISOString()
    if (new Date(end) <= new Date(start)) return setError('End date must be after start date.')
    setSubmitting(true)
    try {
      const result = await rentalApi.create({ vehicleId: selected.id, startDate: start, endDate: end, rateType })
      setBooking({ ...result, vehicleName: selected.name })
      toast('Rental booking created successfully.', 'success')
    } catch (e) { setError(e.message || 'Unable to create rental booking.') }
    finally { setSubmitting(false) }
  }

  if (booking) return <div className="page-bg min-h-screen px-4 py-10"><div className="max-w-xl mx-auto card p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"><CheckCircle2 className="mx-auto text-green-500" size={52}/><h1 className="text-center font-heading text-2xl font-bold mt-4 text-slate-900 dark:text-white">Rental Confirmed</h1><div className="mt-6 rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-sm space-y-2"><p><b>Vehicle:</b> {booking.vehicleName}</p><p><b>Start:</b> {new Date(booking.startDate).toLocaleString()}</p><p><b>End:</b> {new Date(booking.endDate).toLocaleString()}</p><p><b>Duration:</b> {booking.duration} {booking.rateType === 'HOURLY' ? 'hours' : 'days'}</p><p><b>Total:</b> ₹{Number(booking.price).toLocaleString('en-IN')}</p><p><b>Booking ID:</b> {booking.bookingId}</p></div><button className="btn-primary w-full mt-5" onClick={() => navigate('/my-bookings')}>View My Bookings</button></div></div>

  return <div className="page-bg min-h-screen px-4 py-8"><div className="max-w-4xl mx-auto"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-widest text-accent">Backend Booking</p><h1 className="font-heading text-3xl font-bold text-slate-900 dark:text-white">Rent a Car</h1><p className="text-sm text-slate-500 mt-2">Availability, overlap checks and pricing are enforced by the backend.</p></div><form onSubmit={submit} className="card p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5"><label className="block"><span className="label">Vehicle</span>{loading ? <div className="text-sm text-slate-500 flex items-center gap-2"><Loader2 className="animate-spin" size={16}/>Loading available rental vehicles…</div> : <select className="input w-full" value={vehicleId} onChange={e => setVehicleId(e.target.value)}><option value="">Select a vehicle</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} · {v.category} · ₹{v.pricePerDay || v.pricePerHour || '—'}</option>)}</select>}</label>{selected && <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-4 flex gap-3"><Car size={18} className="text-accent"/><div><b>{selected.name}</b><p className="text-sm text-slate-500">{selected.fuel} · {selected.seats} seats · {selected.transmission}</p></div></div>}<div className="grid md:grid-cols-3 gap-4"><label><span className="label">Rate</span><select className="input w-full" value={rateType} onChange={e => setRateType(e.target.value)}><option value="DAILY">Daily</option><option value="HOURLY">Hourly</option></select></label><label><span className="label">Start</span><input className="input w-full" type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)}/></label><label><span className="label">End</span><input className="input w-full" type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)}/></label></div>{duration > 0 && <p className="text-sm text-slate-500">Estimated duration: <b>{duration} {rateType === 'HOURLY' ? 'hours' : 'days'}</b>. Final price is calculated by the server.</p>}{error && <p className="text-sm text-red-500">{error}</p>}<button disabled={submitting || loading} className="btn-primary w-full flex justify-center items-center gap-2" type="submit">{submitting && <Loader2 className="animate-spin" size={17}/>}Confirm Rental</button></form></div></div>
}
