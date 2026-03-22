import { useState, useEffect, useRef } from 'react'
import { MapPin, Navigation2, Crosshair, Clock, X, Search } from 'lucide-react'

// Simulated database of smart suggestions & recent places
const SUGGESTIONS = [
  'Koramangala, Bangalore, Karnataka',
  'Indiranagar, Bangalore, Karnataka',
  'Jayanagar, Bangalore, Karnataka',
  'HSR Layout, Bangalore, Karnataka',
  'Whitefield, Bangalore, Karnataka',
  'Kempegowda International Airport, Bengaluru',
  'Electronic City, Bangalore, Karnataka',
  'Malleshwaram, Bangalore, Karnataka'
]

function SmartInput({ label, value, onChange, placeholder, icon: Icon, colorClass, onGeolocate, autoFocus }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const ref = useRef(null)

  useEffect(() => { setQuery(value) }, [value])

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleSelect = (val) => {
    setQuery(val)
    onChange(val)
    setOpen(false)
  }

  const handleClear = () => {
    setQuery('')
    onChange('')
    setOpen(true)
  }

  const filtered = query 
    ? SUGGESTIONS.filter(s => s.toLowerCase().includes(query.toLowerCase()))
    : SUGGESTIONS.slice(0, 4) // Show recents when empty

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
          onChange={(e) => { setQuery(e.target.value); setOpen(true); onChange(e.target.value) }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="w-full h-10 pl-9 pr-14 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none transition-all placeholder:font-medium placeholder:text-slate-400 shadow-sm"
          autoFocus={autoFocus}
        />
        <div className="absolute right-2 flex items-center gap-1">
          {query && (
            <button onClick={handleClear} className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <X size={12}/>
            </button>
          )}
          {onGeolocate && !query && (
            <button onClick={onGeolocate} title="Use Current Location" className="p-1.5 text-accent hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition-colors">
              <Crosshair size={14}/>
            </button>
          )}
        </div>
      </div>

      {/* Autocomplete Dropdown */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
          {onGeolocate && !query && (
            <button onClick={onGeolocate} className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-accent transition-colors border-b border-slate-100 dark:border-slate-700/50">
               <Crosshair size={14} className="shrink-0"/>
               <span className="text-xs font-bold">Use Current Location</span>
            </button>
          )}
          
          {!query && (
            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/50">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><Clock size={10}/> Recent Locations</span>
            </div>
          )}

          {filtered.length > 0 ? (
            filtered.map((s, i) => (
              <button key={i} onClick={() => handleSelect(s)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left border-b border-slate-50 dark:border-slate-700/30 last:border-0">
                <MapPin size={14} className="text-slate-400 shrink-0"/>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{s}</span>
              </button>
            ))
          ) : (
             <div className="px-4 py-4 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <Search size={16} className="text-slate-300"/>
                No predefined places found. Press enter to use raw text.
             </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Modern unified location picker simulating Google Maps / Native ride apps.
 */
export default function LocationPickerPair({
  from, to,
  onFrom, onTo,
  onFromCityArea, onToCityArea, // kept for backwards compatibility with parent components
  onSwap,
}) {

  // Auto-detect current location (simulated geocoding)
  const handleGeolocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Simulate instant reverse geocoding to a reliable string
          const loc = 'Current Location (Detected)'
          onFrom(loc)
          onFromCityArea?.('Detected', loc)
        },
        () => {
          const loc = 'Koramangala, Bangalore (Detected)'
          onFrom(loc)
          onFromCityArea?.('Bangalore', 'Koramangala')
        }
      )
    } else {
        const loc = 'Koramangala, Bangalore (Detected)'
        onFrom(loc)
        onFromCityArea?.('Bangalore', 'Koramangala')
    }
  }

  const swap = () => {
    onFrom(to)
    onTo(from)
    onFromCityArea?.('Swap City', to)
    onToCityArea?.('Swap City', from)
    onSwap?.()
  }

  // Update parent structured state so map logic still has something. 
  const handleFromChange = (val) => {
    onFrom(val)
    const parts = val.split(',')
    onFromCityArea?.(parts[1]?.trim() || 'Bangalore', parts[0]?.trim() || val)
  }

  const handleToChange = (val) => {
    onTo(val)
    const parts = val.split(',')
    onToCityArea?.(parts[1]?.trim() || 'Bangalore', parts[0]?.trim() || val)
  }

  const isSameError = from && to && from.toLowerCase() === to.toLowerCase()

  return (
    <div className="space-y-3 relative">
      <div className="flex gap-3">
        {/* Timeline Path UI */}
        <div className="flex flex-col items-center pt-7 pb-4 shrink-0">
          <div className="w-3 h-3 rounded-full border-[3px] border-blue-500 bg-white dark:bg-slate-900 z-10 shrink-0 shadow-sm"/>
          <div className="w-0.5 flex-1 my-0.5 border-l-[2px] border-dashed border-slate-300 dark:border-slate-600"/>
          <div className="w-3 h-3 rounded-sm rotate-45 border-[2px] border-emerald-500 bg-emerald-500 z-10 shrink-0 shadow-sm"/>
        </div>

        {/* Inputs */}
        <div className="flex-1 space-y-3 py-1">
          <SmartInput
            label="Pick-Up Location"
            value={from}
            onChange={handleFromChange}
            placeholder="Search pickup location..."
            icon={MapPin}
            colorClass="text-blue-500"
            onGeolocate={handleGeolocate}
          />
          
          <SmartInput
            label="Drop-Off Location"
            value={to}
            onChange={handleToChange}
            placeholder="Search drop destination..."
            icon={Navigation2}
            colorClass="text-emerald-500"
          />
        </div>

        {/* Floating Swap Button */}
        {(from || to) && (
          <button 
            type="button" 
            onClick={swap} 
            title="Swap Locations"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-500 hover:text-accent hover:border-accent transition-colors z-10"
          >
            ⇅
          </button>
        )}
      </div>

      {isSameError && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[11px] font-bold px-3 py-2 rounded-lg border border-red-200 dark:border-red-800/50 flex items-center gap-1.5 animate-pulse mt-2">
          ⚠️ Pick-up and drop locations cannot be the same.
        </div>
      )}
    </div>
  )
}
