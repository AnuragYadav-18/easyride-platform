import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, X, Search, Loader, ChevronDown, Building2, RotateCcw } from 'lucide-react'
import { LOCAL_AREAS } from '../../data/localAreas'
import { CITY_COORDS } from '../../data/cityCoords'

function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) }
}

// ─── State → City mapping ────────────────────────────────────────────────
const STATE_CITIES = {
  'Karnataka':         ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
  'Maharashtra':       ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane'],
  'Delhi NCR':         ['New Delhi', 'Dwarka', 'Rohini'],
  'Telangana':         ['Hyderabad', 'Warangal'],
  'Tamil Nadu':        ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
  'West Bengal':       ['Kolkata', 'Howrah'],
  'Gujarat':           ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Rajasthan':         ['Jaipur', 'Jodhpur', 'Udaipur'],
  'Kerala':            ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  'Uttar Pradesh':     ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Noida', 'Ghaziabad'],
  'Haryana':           ['Gurugram', 'Faridabad'],
  'Madhya Pradesh':    ['Bhopal', 'Indore', 'Jabalpur'],
  'Punjab':            ['Chandigarh', 'Amritsar', 'Ludhiana'],
  'Andhra Pradesh':    ['Visakhapatnam', 'Vijayawada'],
  'Bihar':             ['Patna'],
  'Assam':             ['Guwahati'],
  'Odisha':            ['Bhubaneswar'],
  'Goa':               ['Panaji', 'Margao'],
  'Jharkhand':         ['Ranchi'],
  'Uttarakhand':       ['Dehradun'],
}

const ALL_STATES = Object.keys(STATE_CITIES).sort()

// ─── Compact State Selector ──────────────────────────────────────────────
function StateSelect({ value, onChange, label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', click)
    return () => document.removeEventListener('mousedown', click)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 ml-0.5">{label}</label>
      <button onClick={() => setOpen(!open)}
        className="w-full h-8 px-2.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between gap-1 hover:border-accent transition-colors">
        <span className={value ? 'text-slate-800 dark:text-slate-200 truncate' : 'text-slate-400 truncate'}>
          {value || 'Select state'}
        </span>
        <ChevronDown size={11} className={`text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl max-h-44 overflow-y-auto">
          {ALL_STATES.map(s => (
            <button key={s} onClick={() => { onChange(s); setOpen(false) }}
              className={`w-full text-left px-3 py-1.5 text-[10px] font-semibold border-b border-slate-50 dark:border-slate-700/30 last:border-0 ${
                value === s ? 'bg-blue-50 dark:bg-blue-900/20 text-accent' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Compact City Selector (for a given state) ──────────────────────────
function CitySelect({ label, value, onChange, state }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const cities = state ? (STATE_CITIES[state] || []) : []

  useEffect(() => {
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', click)
    return () => document.removeEventListener('mousedown', click)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 ml-0.5">{label}</label>
      <button onClick={() => state && setOpen(!open)} disabled={!state}
        className="w-full h-8 px-2.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between gap-1 hover:border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        <div className="flex items-center gap-1.5 min-w-0">
          <Building2 size={11} className="text-accent shrink-0" />
          <span className={value ? 'text-slate-800 dark:text-slate-200 truncate' : 'text-slate-400 truncate'}>
            {value || (state ? 'Select city' : 'Select state first')}
          </span>
        </div>
        <ChevronDown size={11} className={`text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && cities.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl max-h-40 overflow-y-auto">
          {cities.map(c => (
            <button key={c} onClick={() => { onChange(c); setOpen(false) }}
              className={`w-full text-left px-3 py-1.5 text-[10px] font-semibold border-b border-slate-50 dark:border-slate-700/30 last:border-0 ${
                value === c ? 'bg-blue-50 dark:bg-blue-900/20 text-accent' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Area search within city ─────────────────────────────────────────────
function AreaInput({ value, onChange, onSelect, placeholder, city, colorClass }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => { setQuery(value) }, [value])
  useEffect(() => {
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', click)
    return () => document.removeEventListener('mousedown', click)
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const doSearch = useCallback(debounce(async (q, selectedCity) => {
    if (!q || q.length < 2 || !selectedCity) { setResults([]); setLoading(false); return }

    const localAreas = LOCAL_AREAS[selectedCity] || []
    const qLower = q.toLowerCase()
    const localMatches = localAreas
      .filter(a => a.toLowerCase().includes(qLower)).slice(0, 4)
      .map(a => ({ label: a, sublabel: selectedCity, isLocal: true, area: a, city: selectedCity }))

    let apiMatches = []
    if (q.length >= 3) {
      if (abortRef.current) abortRef.current.abort()
      abortRef.current = new AbortController()
      try {
        const coords = CITY_COORDS[selectedCity]
        if (!coords) { setLoading(false); setResults(localMatches); setOpen(localMatches.length > 0); return }
        const delta = 0.35
        const vb = `&viewbox=${coords.lng - delta},${coords.lat + delta},${coords.lng + delta},${coords.lat - delta}&bounded=1`
        const [r1, r2] = await Promise.all([
          fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=in&addressdetails=1${vb}`,
            { signal: abortRef.current.signal, headers: { 'Accept-Language': 'en' } }),
          fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ' ' + selectedCity)}&format=json&limit=3&countrycodes=in&addressdetails=1`,
            { signal: abortRef.current.signal, headers: { 'Accept-Language': 'en' } }),
        ])
        const [d1, d2] = await Promise.all([r1.json(), r2.json()])
        const seen = new Set()
        const all = [...d1, ...d2].filter(d => { const k = `${parseFloat(d.lat).toFixed(3)}_${parseFloat(d.lon).toFixed(3)}`; if (seen.has(k)) return false; seen.add(k); return true })
        const localLabels = new Set(localMatches.map(m => m.label.toLowerCase()))
        apiMatches = all.map(d => {
          const a = d.address || {}; const name = d.display_name.split(',')[0]
          const area = a.neighbourhood || a.suburb || a.quarter || ''
          return { label: name !== selectedCity ? name : area || name, sublabel: [area, a.city || selectedCity].filter(Boolean).filter(s => s !== name).join(', ') || selectedCity, isLocal: false, area: name, city: selectedCity, lat: parseFloat(d.lat), lon: parseFloat(d.lon) }
        }).filter(d => d.label && !localLabels.has(d.label.toLowerCase())).slice(0, 4)
      } catch (e) { if (e.name !== 'AbortError') apiMatches = [] }
    }
    setResults([...localMatches, ...apiMatches]); setOpen(localMatches.length > 0 || apiMatches.length > 0); setLoading(false)
  }, 400), [])

  const handleChange = (e) => {
    const v = e.target.value; setQuery(v); onChange(v)
    if (v.length >= 2 && city) { setLoading(true); doSearch(v, city) } else { setResults([]); setOpen(false) }
  }

  const handleSelect = async (item) => {
    const fullLabel = `${item.label}, ${item.city}`; setQuery(fullLabel); setOpen(false); setResults([])
    if (item.isLocal) {
      onSelect(fullLabel, item)
      try { const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(item.area + ', ' + item.city + ', India')}&format=json&limit=1&countrycodes=in`); const data = await r.json(); if (data[0]) onSelect(fullLabel, { ...item, lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }) } catch {}
    } else { onSelect(fullLabel, item) }
  }

  return (
    <div className="relative" ref={ref}>
      <div className="relative flex items-center">
        <MapPin size={12} className={`absolute left-2.5 ${colorClass}`} />
        <input type="text" value={query} onChange={handleChange}
          onFocus={() => {
            if (results.length > 0) setOpen(true)
            else if (!query && city) {
              const areas = (LOCAL_AREAS[city] || []).slice(0, 5).map(a => ({ label: a, sublabel: city, isLocal: true, area: a, city }))
              if (areas.length) { setResults(areas); setOpen(true) }
            }
          }}
          placeholder={city ? placeholder : 'Select city first'}
          disabled={!city}
          className="w-full h-8 pl-8 pr-8 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none transition-all placeholder:font-medium placeholder:text-slate-400 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          autoComplete="off" />
        {loading && <Loader size={10} className="absolute right-2.5 text-slate-400 animate-spin" />}
        {query && !loading && <button onClick={() => { setQuery(''); onChange(''); setResults([]) }} className="absolute right-2 p-1 text-slate-400 hover:text-slate-600"><X size={10} /></button>}
      </div>
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto">
          {results.map((item, i) => (
            <button key={i} onClick={() => handleSelect(item)}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 text-left border-b border-slate-50 dark:border-slate-700/30 last:border-0">
              <MapPin size={10} className={item.isLocal ? 'text-blue-500' : 'text-slate-400'} />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">{item.label}</p>
                <p className="text-[9px] text-slate-400 truncate">{item.sublabel}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * RentalLocationPicker — State-based:
 * 1. User picks STATE first
 * 2. Pickup CITY within that state
 * 3. Drop can be: Same pickup location OR any city within SAME STATE
 * 4. Cross-state NOT allowed
 */
export default function RentalLocationPicker({
  pickupLoc, dropLoc,
  onPickupLoc, onDropLoc,
  onPickupCityArea, onDropCityArea,
}) {
  const [state, setState] = useState('')
  const [pickupCity, setPickupCity] = useState('')
  const [dropCity, setDropCity] = useState('')
  const [returnSame, setReturnSame] = useState(true)

  // When return-same, sync drop with pickup
  useEffect(() => {
    if (returnSame && pickupLoc) {
      onDropLoc(pickupLoc)
      setDropCity(pickupCity)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnSame, pickupLoc])

  const handleStateChange = (s) => {
    setState(s)
    setPickupCity(''); setDropCity('')
    onPickupLoc(''); onDropLoc('')
  }

  const handlePickupCityChange = (c) => {
    setPickupCity(c); onPickupLoc('')
    if (returnSame) { setDropCity(c); onDropLoc('') }
  }

  const handleDropCityChange = (c) => {
    setDropCity(c); onDropLoc('')
  }

  const handlePickupSelect = (label, item) => {
    onPickupLoc(label)
    onPickupCityArea?.(item?.city || '', item?.area || '')
    if (returnSame) {
      onDropLoc(label)
      onDropCityArea?.(item?.city || '', item?.area || '')
    }
  }

  const stateLabel = state || 'your state'

  return (
    <div className="space-y-2.5">
      {/* State Selector */}
      <StateSelect label="State" value={state} onChange={handleStateChange} />

      {/* Pickup Section */}
      <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-xl p-2.5">
        <div className="flex items-center gap-1.5 mb-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Pickup</span>
        </div>
        <div className="grid grid-cols-[1fr_1.5fr] gap-2">
          <CitySelect label="City" value={pickupCity} onChange={handlePickupCityChange} state={state} />
          <div>
            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 ml-0.5">Hub / Area</label>
            <AreaInput
              value={pickupLoc} onChange={(v) => onPickupLoc(v)}
              onSelect={handlePickupSelect}
              placeholder="Search pickup hub..." city={pickupCity} colorClass="text-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Return / Drop Toggle */}
      <div className="flex items-center justify-center gap-3 py-0.5">
        <button onClick={() => setReturnSame(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${
            returnSame
              ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
          }`}>
          <RotateCcw size={10} />
          Return to same location
        </button>
        <button onClick={() => setReturnSame(false)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${
            !returnSame
              ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700 text-orange-600 dark:text-orange-400 shadow-sm'
              : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
          }`}>
          <MapPin size={10} />
          Drop at different city
        </button>
      </div>

      {/* Drop Section */}
      <div className={`rounded-xl p-2.5 border ${
        returnSame
          ? 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-200/50 dark:border-slate-700/40'
          : 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30'
      }`}>
        <div className="flex items-center gap-1.5 mb-2">
          <div className="w-2 h-2 rounded-sm rotate-45 bg-emerald-500" />
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Drop-off</span>
          {returnSame && <span className="text-[9px] font-semibold text-slate-400 ml-1">— Same as pickup</span>}
          {!returnSame && <span className="text-[9px] font-semibold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded ml-1">Different city in {stateLabel}</span>}
        </div>

        {returnSame ? (
          // Same location — just show the text
          <div className="h-8 px-3 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 flex items-center gap-2 text-slate-500">
            <RotateCcw size={11} className="text-slate-400" />
            {pickupLoc || 'Will be same as pickup location'}
          </div>
        ) : (
          // Different city in same state
          <div className="grid grid-cols-[1fr_1.5fr] gap-2">
            <CitySelect label={`City in ${stateLabel}`} value={dropCity} onChange={handleDropCityChange} state={state} />
            <div>
              <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 ml-0.5">Hub / Area</label>
              <AreaInput
                value={dropLoc} onChange={(v) => onDropLoc(v)}
                onSelect={(label, item) => { onDropLoc(label); onDropCityArea?.(item?.city || '', item?.area || '') }}
                placeholder="Search drop hub..." city={dropCity} colorClass="text-emerald-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Info note */}
      {!returnSame && (
        <div className="bg-amber-50/80 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 text-[9px] font-bold px-3 py-1.5 rounded-lg border border-amber-200/60 dark:border-amber-800/30 flex items-center gap-1.5">
          ℹ️ One-way drop available at any EasyRide hub within {stateLabel}. Extra charges may apply.
        </div>
      )}
    </div>
  )
}
