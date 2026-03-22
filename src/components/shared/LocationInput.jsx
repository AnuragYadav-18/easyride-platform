import { useState, useRef, useEffect, useCallback } from 'react'
import { MapPin, Loader, Navigation, X } from 'lucide-react'

function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) }
}

// Map city names → Indian state names for client-side filtering
const CITY_STATE = {
  'Bangalore': 'Karnataka', 'Bengaluru': 'Karnataka', 'Mysore': 'Karnataka', 'Hubli': 'Karnataka', 'Mangalore': 'Karnataka',
  'Mumbai': 'Maharashtra', 'Pune': 'Maharashtra', 'Nagpur': 'Maharashtra', 'Nashik': 'Maharashtra', 'Aurangabad': 'Maharashtra',
  'Delhi': 'Delhi', 'New Delhi': 'Delhi',
  'Hyderabad': 'Telangana', 'Warangal': 'Telangana', 'Nizamabad': 'Telangana',
  'Chennai': 'Tamil Nadu', 'Coimbatore': 'Tamil Nadu', 'Madurai': 'Tamil Nadu', 'Salem': 'Tamil Nadu', 'Trichy': 'Tamil Nadu',
  'Kolkata': 'West Bengal', 'Howrah': 'West Bengal', 'Durgapur': 'West Bengal',
  'Ahmedabad': 'Gujarat', 'Surat': 'Gujarat', 'Vadodara': 'Gujarat', 'Rajkot': 'Gujarat',
  'Jaipur': 'Rajasthan', 'Jodhpur': 'Rajasthan', 'Udaipur': 'Rajasthan', 'Kota': 'Rajasthan',
  'Lucknow': 'Uttar Pradesh', 'Kanpur': 'Uttar Pradesh', 'Agra': 'Uttar Pradesh', 'Varanasi': 'Uttar Pradesh', 'Noida': 'Uttar Pradesh', 'Ghaziabad': 'Uttar Pradesh',
  'Bhopal': 'Madhya Pradesh', 'Indore': 'Madhya Pradesh', 'Jabalpur': 'Madhya Pradesh',
  'Bhubaneswar': 'Odisha', 'Cuttack': 'Odisha',
  'Guwahati': 'Assam',
  'Chandigarh': 'Punjab', 'Amritsar': 'Punjab', 'Ludhiana': 'Punjab',
  'Patna': 'Bihar',
  'Ranchi': 'Jharkhand',
  'Raipur': 'Chhattisgarh',
  'Kochi': 'Kerala', 'Thiruvananthapuram': 'Kerala', 'Kozhikode': 'Kerala', 'Thrissur': 'Kerala',
  'Visakhapatnam': 'Andhra Pradesh', 'Vijayawada': 'Andhra Pradesh', 'Guntur': 'Andhra Pradesh',
  'Gurgaon': 'Haryana', 'Faridabad': 'Haryana',
  'Dehradun': 'Uttarakhand',
  'Shimla': 'Himachal Pradesh',
  'Jammu': 'Jammu and Kashmir', 'Srinagar': 'Jammu and Kashmir',
  'Pondicherry': 'Puducherry',
  'Goa': 'Goa', 'Panaji': 'Goa',
}

export default function LocationInput({ label, value, onChange, placeholder='Search location…', error, icon='blue', showGPS=false, filterCity='', className='' }) {
  const [q, setQ]         = useState(value || '')
  const [results, setRes] = useState([])
  const [open, setOpen]   = useState(false)
  const [load, setLoad]   = useState(false)
  const [geoLoad, setGeo] = useState(false)
  const wrap  = useRef(null)
  const input = useRef(null)
  const abort = useRef(null)

  useEffect(() => { setQ(value || '') }, [value])

  useEffect(() => {
    const fn = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  // Resolve which state to filter to based on filterCity prop
  const targetState = filterCity ? (CITY_STATE[filterCity] || '') : ''

  const doSearch = useCallback(debounce(async (query) => {
    if (!query || query.length < 3) { setRes([]); setLoad(false); return }
    if (abort.current) abort.current.abort()
    abort.current = new AbortController()
    setLoad(true)
    try {
      // Append city to query for geographic bias (e.g. "BTM Bangalore")
      const biasedQuery = filterCity ? `${query} ${filterCity}` : query
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(biasedQuery)}&format=json&limit=10&countrycodes=in&addressdetails=1`,
        { signal: abort.current.signal, headers: { 'Accept-Language': 'en' } }
      )
      const data = await r.json()
      const seen = new Set()
      const formatted = data.map(d => {
        const a = d.address || {}
        const area  = a.neighbourhood || a.suburb || a.quarter || a.road || a.amenity || ''
        const city  = a.city || a.town || a.village || ''
        const state = a.state || ''
        const parts = [area, city, state].filter(Boolean)
        const lbl = parts.length >= 2 ? parts.join(', ') : d.display_name.split(',').slice(0,3).join(',').trim()
        return { label: lbl, state, lat: parseFloat(d.lat), lon: parseFloat(d.lon) }
      }).filter(d => {
        if (!d.label || seen.has(d.label)) return false
        // If we know the target state, filter out results from other states
        if (targetState && d.state && d.state !== targetState) return false
        seen.add(d.label); return true
      })
      setRes(formatted)
      setOpen(formatted.length > 0)
    } catch(e) { if (e.name !== 'AbortError') setRes([]) }
    finally { setLoad(false) }
  }, 500), [filterCity, targetState])

  const handleChange = e => {
    const v = e.target.value; setQ(v)
    onChange('', null)
    if (v.length >= 3) { setLoad(true); doSearch(v) }
    else { setRes([]); setOpen(false) }
  }

  const select = p => {
    setQ(p.label); onChange(p.label, { lat: p.lat, lon: p.lon })
    setOpen(false); setRes([])
  }

  const clear = () => { setQ(''); onChange('', null); setRes([]); setOpen(false); input.current?.focus() }

  const gps = async () => {
    if (!navigator.geolocation) return
    setGeo(true)
    try {
      const pos = await new Promise((res,rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout:8000 }))
      const { latitude:lat, longitude:lon } = pos.coords
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, { headers:{'Accept-Language':'en'} })
      const d = await r.json()
      const a = d.address || {}
      const lbl = [a.neighbourhood||a.suburb||a.road, a.city||a.town||a.village, a.state].filter(Boolean).join(', ')
      setQ(lbl); onChange(lbl, { lat, lon })
    } catch {}
    finally { setGeo(false) }
  }

  const pinColor = icon === 'green' ? 'text-emerald-500' : 'text-accent'

  return (
    <div className={`relative ${className}`} ref={wrap}>
      {label && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">{label}</label>}
      <div className="relative">
        <MapPin size={15} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${pinColor} pointer-events-none`}/>
        <input ref={input} type="text" value={q} onChange={handleChange}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={placeholder} autoComplete="off"
          className={`w-full border-2 rounded-xl pl-10 pr-20 py-3 text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-700 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all ${
            error ? 'border-red-400' : 'border-slate-200 dark:border-slate-600 focus:border-accent focus:ring-2 focus:ring-accent/15'
          }`}/>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {load && <Loader size={14} className="text-slate-400 animate-spin"/>}
          {q && !load && <button type="button" onClick={clear} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={14}/></button>}
          {showGPS && (
            <button type="button" onClick={gps} disabled={geoLoad}
              className="text-accent hover:text-accent-hover disabled:opacity-50 transition-colors" title="Use current location">
              {geoLoad ? <Loader size={15} className="animate-spin"/> : <Navigation size={15}/>}
            </button>
          )}
        </div>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}

      {open && results.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-card-hover overflow-hidden max-h-56 overflow-y-auto">
          {results.map((p,i) => (
            <button key={i} type="button" onClick={() => select(p)}
              className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-b border-slate-100 dark:border-slate-700 last:border-0 flex items-start gap-3">
              <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5"/>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white leading-tight">{p.label}</p>
                {p.state && <p className="text-xs text-slate-400 mt-0.5">{p.state}</p>}
              </div>
            </button>
          ))}
        </div>
      )}
      {open && q.length >= 3 && !load && results.length === 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs text-slate-500 text-center">
          No results found. Try a more specific search.
        </div>
      )}
    </div>
  )
}
