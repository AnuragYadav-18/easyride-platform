import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, Navigation2, Crosshair, X, Search, Loader, ChevronDown } from 'lucide-react'
import { LOCAL_AREAS } from '../../data/localAreas'
import { CITY_COORDS } from '../../data/cityCoords'

function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) }
}

// All supported cities (sorted)
const SUPPORTED_CITIES = Object.keys(CITY_COORDS).sort()

/**
 * Single location input — searches ONLY within the selected city.
 */
function CityInput({ label, value, onChange, onSelect, placeholder, icon: Icon, colorClass, city, onGeolocate, geoLoading }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => { setQuery(value) }, [value])

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Search within city: local areas first, then Nominatim (bounded)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const doSearch = useCallback(debounce(async (q, selectedCity) => {
    if (!q || q.length < 2 || !selectedCity) { setResults([]); setLoading(false); return }

    // 1) Local areas — instant
    const localAreas = LOCAL_AREAS[selectedCity] || []
    const qLower = q.toLowerCase()
    const localMatches = localAreas
      .filter(a => a.toLowerCase().includes(qLower))
      .slice(0, 5)
      .map(a => ({
        label: a,
        sublabel: selectedCity,
        isLocal: true,
        area: a,
        city: selectedCity,
      }))

    // 2) Nominatim — search within city area (companies, metro, malls, landmarks, everything)
    let apiMatches = []
    if (q.length >= 3) {
      if (abortRef.current) abortRef.current.abort()
      abortRef.current = new AbortController()
      try {
        const coords = CITY_COORDS[selectedCity]
        const delta = 0.35 // ~35 km radius
        const vb = `&viewbox=${coords.lng - delta},${coords.lat + delta},${coords.lng + delta},${coords.lat - delta}&bounded=1`

        // Run 2 searches: one with city name (areas), one without (POIs like metros, malls)
        const [r1, r2] = await Promise.all([
          fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&countrycodes=in&addressdetails=1${vb}`,
            { signal: abortRef.current.signal, headers: { 'Accept-Language': 'en' } }
          ),
          fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ' ' + selectedCity)}&format=json&limit=4&countrycodes=in&addressdetails=1`,
            { signal: abortRef.current.signal, headers: { 'Accept-Language': 'en' } }
          ),
        ])
        const [data1, data2] = await Promise.all([r1.json(), r2.json()])

        // Merge & deduplicate
        const seen = new Set()
        const allData = [...data1, ...data2].filter(d => {
          const key = `${parseFloat(d.lat).toFixed(3)}_${parseFloat(d.lon).toFixed(3)}`
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })

        const localLabels = new Set(localMatches.map(m => m.label.toLowerCase()))
        apiMatches = allData
          .map(d => {
            const a = d.address || {}
            // Better name: show actual place name, road, amenity, landmark etc.
            const placeName = d.display_name.split(',')[0]
            const area = a.neighbourhood || a.suburb || a.quarter || ''
            const road = a.road || ''
            // Use place name if it's not just the city/state
            const name = placeName !== selectedCity && placeName !== a.state
              ? placeName
              : area || road || placeName
            const sub = [area, a.city || a.town || selectedCity, a.state_district || '']
              .filter(Boolean)
              .filter(s => s !== name) // don't repeat
              .join(', ')
            return {
              label: name,
              sublabel: sub || selectedCity,
              isLocal: false,
              area: name,
              city: selectedCity,
              lat: parseFloat(d.lat),
              lon: parseFloat(d.lon),
            }
          })
          .filter(d => d.label && !localLabels.has(d.label.toLowerCase()))
          .slice(0, 6)
      } catch (e) {
        if (e.name !== 'AbortError') apiMatches = []
      }
    }

    setResults([...localMatches, ...apiMatches])
    setOpen(localMatches.length > 0 || apiMatches.length > 0)
    setLoading(false)
  }, 400), [])

  const handleChange = (e) => {
    const v = e.target.value
    setQuery(v)
    onChange(v, null)
    if (v.length >= 2 && city) {
      setLoading(true)
      doSearch(v, city)
    } else {
      setResults([])
      setOpen(false)
    }
  }

  const handleSelect = async (item) => {
    const fullLabel = `${item.label}, ${item.city}`
    setQuery(fullLabel)
    setOpen(false)
    setResults([])

    if (item.isLocal) {
      // Geocode local area for exact coords
      onSelect(fullLabel, null, item)
      try {
        const r = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(item.area + ', ' + item.city + ', India')}&format=json&limit=1&countrycodes=in`,
          { headers: { 'Accept-Language': 'en' } }
        )
        const data = await r.json()
        if (data[0]) {
          onSelect(fullLabel, { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }, item)
        }
      } catch {}
    } else {
      onSelect(fullLabel, { lat: item.lat, lon: item.lon }, item)
    }
  }

  const handleClear = () => {
    setQuery('')
    onChange('', null)
    setResults([])
    setOpen(false)
  }

  return (
    <div className="relative flex-1" ref={ref}>
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 ml-0.5">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon size={14} className={`absolute left-3 ${colorClass}`} />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => {
            if (results.length > 0) setOpen(true)
            else if (!query && city) {
              // Show popular areas when focused
              const areas = (LOCAL_AREAS[city] || []).slice(0, 6).map(a => ({
                label: a, sublabel: city, isLocal: true, area: a, city,
              }))
              if (areas.length) { setResults(areas); setOpen(true) }
            }
          }}
          placeholder={city ? placeholder : 'Select city first ↑'}
          disabled={!city}
          className="w-full h-10 pl-9 pr-14 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none transition-all placeholder:font-medium placeholder:text-slate-400 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          autoComplete="off"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {loading && <Loader size={12} className="text-slate-400 animate-spin" />}
          {query && !loading && (
            <button onClick={handleClear} className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={12} />
            </button>
          )}
          {onGeolocate && !query && city && (
            <button onClick={onGeolocate} disabled={geoLoading} title="Use GPS" className="p-1.5 text-accent hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors disabled:opacity-50">
              {geoLoading ? <Loader size={14} className="animate-spin" /> : <Crosshair size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
          {results.map((item, i) => (
            <button key={i} onClick={() => handleSelect(item)} className="w-full flex items-start gap-3 px-4 py-2.5 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors text-left border-b border-slate-50 dark:border-slate-700/30 last:border-0">
              <div className={`w-7 h-7 rounded-full ${item.isLocal ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-slate-100 dark:bg-slate-700/60'} flex items-center justify-center shrink-0 mt-0.5`}>
                <MapPin size={12} className={item.isLocal ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{item.label}</p>
                <p className="text-[10px] text-slate-400 truncate">{item.sublabel}</p>
              </div>
            </button>
          ))}
          {query.length >= 2 && !loading && results.length === 0 && (
            <div className="px-4 py-3 text-center text-xs text-slate-400">
              No areas found in {city}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * City Selector — user picks a city, then searches areas within it.
 */
function CitySelector({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    const click = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', click)
    return () => document.removeEventListener('mousedown', click)
  }, [])

  const filtered = search
    ? SUPPORTED_CITIES.filter(c => c.toLowerCase().includes(search.toLowerCase()))
    : SUPPORTED_CITIES

  return (
    <div className="relative" ref={ref}>
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 ml-0.5">
        Your City
      </label>
      <button
        onClick={() => setOpen(!open)}
        className="w-full h-10 px-3 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between gap-2 hover:border-accent transition-colors text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <MapPin size={14} className="text-accent shrink-0" />
          <span className={value ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
            {value || 'Select your city'}
          </span>
        </div>
        <ChevronDown size={14} className={`text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
          {/* Search within cities */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-700/50">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search city..."
                className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 outline-none focus:border-accent"
                autoFocus
              />
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto">
            {filtered.length > 0 ? filtered.map(city => (
              <button key={city} onClick={() => { onChange(city); setOpen(false); setSearch('') }}
                className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors border-b border-slate-50 dark:border-slate-700/30 last:border-0 ${
                  value === city ? 'bg-blue-50 dark:bg-blue-900/20 text-accent' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}>
                {city}
              </button>
            )) : (
              <div className="px-4 py-3 text-center text-xs text-slate-400">City not found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * LocationPickerPair — Rapido-style:
 * 1. Pick City first
 * 2. Search only within that city
 * 3. No inter-city rides
 */
export default function LocationPickerPair({
  from, to,
  onFrom, onTo,
  onFromCoords, onToCoords,
  onFromCityArea, onToCityArea,
  onSwap,
  onCityChange,
}) {
  const [city, setCity] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)

  // Auto-detect city via GPS on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude: lat, longitude: lon } = pos.coords
            const r = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
              { headers: { 'Accept-Language': 'en' } }
            )
            const d = await r.json()
            const a = d.address || {}
            const detected = a.city || a.town || a.village || ''
            const match = SUPPORTED_CITIES.find(c =>
              c.toLowerCase() === detected.toLowerCase() ||
              detected.toLowerCase().includes(c.toLowerCase()) ||
              c.toLowerCase().includes(detected.toLowerCase())
            )
            if (match) {
              setCity(match)
              onCityChange?.(match)
            }
          } catch {}
        },
        () => {},
        { timeout: 5000 }
      )
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCityChange = (newCity) => {
    setCity(newCity)
    onCityChange?.(newCity)
    // Clear locations when city changes
    onFrom('')
    onTo('')
    onFromCoords?.(null)
    onToCoords?.(null)
  }

  // GPS for pickup
  const handleGeolocate = async () => {
    if (!navigator.geolocation) return
    setGeoLoading(true)
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 10000 })
      )
      const { latitude: lat, longitude: lon } = pos.coords
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const d = await r.json()
      const a = d.address || {}
      const area = a.neighbourhood || a.suburb || a.road || ''
      const detectedCity = a.city || a.town || a.village || ''
      const label = area ? `${area}, ${detectedCity}` : detectedCity

      // Also set city if not set
      if (!city) {
        const match = SUPPORTED_CITIES.find(c =>
          c.toLowerCase() === detectedCity.toLowerCase() ||
          detectedCity.toLowerCase().includes(c.toLowerCase())
        )
        if (match) { setCity(match); onCityChange?.(match) }
      }

      onFrom(label)
      onFromCoords?.({ lat, lon })
      onFromCityArea?.(detectedCity, area)
    } catch {} finally {
      setGeoLoading(false)
    }
  }

  const handleFromSelect = (label, coords, item) => {
    onFrom(label)
    if (coords) onFromCoords?.(coords)
    onFromCityArea?.(item?.city || '', item?.area || '')
  }

  const handleToSelect = (label, coords, item) => {
    onTo(label)
    if (coords) onToCoords?.(coords)
    onToCityArea?.(item?.city || '', item?.area || '')
  }

  const isSameError = from && to && from.toLowerCase() === to.toLowerCase()

  return (
    <div className="space-y-3">
      {/* City Selector */}
      <CitySelector value={city} onChange={handleCityChange} />

      {/* Pickup & Drop */}
      <div className="flex gap-3">
        {/* Timeline dots */}
        <div className="flex flex-col items-center pt-7 pb-4 shrink-0">
          <div className="w-3 h-3 rounded-full border-[3px] border-blue-500 bg-white dark:bg-slate-900 z-10 shrink-0 shadow-sm" />
          <div className="w-0.5 flex-1 my-0.5 border-l-[2px] border-dashed border-slate-300 dark:border-slate-600" />
          <div className="w-3 h-3 rounded-sm rotate-45 border-[2px] border-emerald-500 bg-emerald-500 z-10 shrink-0 shadow-sm" />
        </div>

        {/* Inputs */}
        <div className="flex-1 space-y-3 py-1 relative">
          <CityInput
            label="Pick-Up"
            value={from}
            onChange={(v) => { onFrom(v); onFromCoords?.(null) }}
            onSelect={handleFromSelect}
            placeholder="Search area in this city..."
            icon={MapPin}
            colorClass="text-blue-500"
            city={city}
            onGeolocate={handleGeolocate}
            geoLoading={geoLoading}
          />

          <CityInput
            label="Drop-Off"
            value={to}
            onChange={(v) => { onTo(v); onToCoords?.(null) }}
            onSelect={handleToSelect}
            placeholder="Where are you going?"
            icon={Navigation2}
            colorClass="text-emerald-500"
            city={city}
          />

          {/* Swap */}
          {(from || to) && (
            <button
              type="button"
              onClick={onSwap}
              title="Swap"
              className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-500 hover:text-accent hover:border-accent transition-colors z-10"
            >
              ⇅
            </button>
          )}
        </div>
      </div>

      {/* Same location error */}
      {isSameError && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[11px] font-bold px-3 py-2 rounded-lg border border-red-200 dark:border-red-800/50 flex items-center gap-1.5">
          ⚠️ Pick-up and drop cannot be the same.
        </div>
      )}
    </div>
  )
}
