import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, X, Loader, ChevronDown, Building2, RotateCcw } from 'lucide-react'
import {
  LOCATION_STATES,
  getAreaSuggestions,
  getCityDisplayLabel,
  getStateCities,
  resolveAreaCoords,
  searchLocationOptions,
} from '../../utils/locationDirectory'

function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

function StateSelect({ value, onChange, label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = event => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</label>
      <button
        onClick={() => setOpen(value => !value)}
        className="flex h-8 w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold shadow-sm transition-colors hover:border-accent dark:border-slate-700 dark:bg-slate-900"
      >
        <span className={value ? 'truncate text-slate-800 dark:text-slate-200' : 'truncate text-slate-400'}>
          {value || 'Select state'}
        </span>
        <ChevronDown size={11} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-xl border border-slate-100 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          {LOCATION_STATES.map(state => (
            <button
              key={state}
              onClick={() => {
                onChange(state)
                setOpen(false)
              }}
              className={`w-full border-b border-slate-50 px-3 py-1.5 text-left text-[10px] font-semibold last:border-0 dark:border-slate-700/30 ${
                value === state ? 'bg-blue-50 text-accent dark:bg-blue-900/20' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
              }`}
            >
              {state}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CitySelect({ label, value, onChange, state }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const cities = state ? getStateCities(state) : []

  useEffect(() => {
    const handleClick = event => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</label>
      <button
        onClick={() => state && setOpen(value => !value)}
        disabled={!state}
        className="flex h-8 w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold shadow-sm transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <Building2 size={11} className="shrink-0 text-accent" />
          <span className={value ? 'truncate text-slate-800 dark:text-slate-200' : 'truncate text-slate-400'}>
            {value || (state ? 'Select city' : 'Select state first')}
          </span>
        </div>
        <ChevronDown size={11} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && cities.length > 0 && (
        <div className="absolute z-50 mt-1 max-h-44 w-full overflow-y-auto rounded-xl border border-slate-100 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          {cities.map(city => (
            <button
              key={city}
              onClick={() => {
                onChange(city)
                setOpen(false)
              }}
              className={`w-full border-b border-slate-50 px-3 py-1.5 text-left text-[10px] font-semibold last:border-0 dark:border-slate-700/30 ${
                value === city ? 'bg-blue-50 text-accent dark:bg-blue-900/20' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AreaInput({ value, onChange, onSelect, placeholder, city, state, colorClass }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    setQuery(value)
  }, [value])

  useEffect(() => {
    const handleClick = event => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const doSearch = useCallback(
    debounce(async (searchValue, selectedCity, selectedState, signal) => {
      if (!searchValue || searchValue.length < 2 || !selectedCity) {
        setResults([])
        setOpen(false)
        setLoading(false)
        return
      }

      const matches = await searchLocationOptions({
        query: searchValue,
        city: selectedCity,
        state: selectedState,
        signal,
        localLimit: 5,
        apiLimit: 5,
      })

      setResults(matches)
      setOpen(matches.length > 0)
      setLoading(false)
    }, 350),
    []
  )

  const handleChange = event => {
    const nextValue = event.target.value
    setQuery(nextValue)
    onChange(nextValue)

    if (abortRef.current) abortRef.current.abort()

    if (nextValue.length >= 2 && city) {
      setLoading(true)
      abortRef.current = new AbortController()
      doSearch(nextValue, city, state, abortRef.current.signal)
    } else {
      setLoading(false)
      setResults([])
      setOpen(false)
    }
  }

  const handleSelect = async item => {
    const fullLabel = `${item.label}, ${item.city}`
    setQuery(fullLabel)
    setOpen(false)
    setResults([])

    if (item.isLocal) {
      onSelect(fullLabel, item)
      const coords = await resolveAreaCoords(item.area, item.city, item.state)
      if (coords) onSelect(fullLabel, { ...item, ...coords })
      return
    }

    onSelect(fullLabel, item)
  }

  const handleFocus = () => {
    if (results.length > 0) {
      setOpen(true)
      return
    }

    if (!query && city) {
      const suggestions = getAreaSuggestions(city, state)
        .slice(0, 5)
        .map(area => ({
          label: area,
          sublabel: getCityDisplayLabel(city, state),
          isLocal: true,
          area,
          city,
          state,
        }))

      if (suggestions.length > 0) {
        setResults(suggestions)
        setOpen(true)
      }
    }
  }

  const handleClear = () => {
    if (abortRef.current) abortRef.current.abort()
    setQuery('')
    onChange('')
    setLoading(false)
    setResults([])
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <div className="relative flex items-center">
        <MapPin size={12} className={`absolute left-2.5 ${colorClass}`} />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={city ? placeholder : 'Select city first'}
          disabled={!city}
          className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-[11px] font-semibold shadow-sm outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
          autoComplete="off"
        />

        {loading && <Loader size={10} className="absolute right-2.5 animate-spin text-slate-400" />}
        {query && !loading && (
          <button onClick={handleClear} className="absolute right-2 p-1 text-slate-400 transition-colors hover:text-slate-600">
            <X size={10} />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-100 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          {results.map((item, index) => (
            <button
              key={`${item.label}-${index}`}
              onClick={() => handleSelect(item)}
              className="flex w-full items-center gap-2 border-b border-slate-50 px-3 py-2 text-left transition-colors last:border-0 hover:bg-blue-50/50 dark:border-slate-700/30 dark:hover:bg-blue-900/20"
            >
              <MapPin size={10} className={item.isLocal ? 'text-blue-500' : 'text-slate-400'} />
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold text-slate-800 dark:text-slate-200">{item.label}</p>
                <p className="truncate text-[9px] text-slate-400">{item.sublabel}</p>
              </div>
            </button>
          ))}

          {query.length >= 2 && !loading && results.length === 0 && (
            <div className="px-3 py-2.5 text-center text-[10px] text-slate-400">
              No hubs or landmarks found in {getCityDisplayLabel(city, state)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function RentalLocationPicker({
  pickupLoc,
  dropLoc,
  onPickupLoc,
  onDropLoc,
  onPickupCityArea,
  onDropCityArea,
}) {
  const [state, setState] = useState('')
  const [pickupCity, setPickupCity] = useState('')
  const [dropCity, setDropCity] = useState('')
  const [returnSame, setReturnSame] = useState(true)

  useEffect(() => {
    if (returnSame && pickupLoc) {
      onDropLoc(pickupLoc)
      setDropCity(pickupCity)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnSame, pickupCity, pickupLoc])

  const handleStateChange = nextState => {
    setState(nextState)
    setPickupCity('')
    setDropCity('')
    onPickupLoc('')
    onDropLoc('')
    onPickupCityArea?.('', '')
    onDropCityArea?.('', '')
  }

  const handlePickupCityChange = nextCity => {
    setPickupCity(nextCity)
    onPickupLoc('')
    onPickupCityArea?.('', '')

    if (returnSame) {
      setDropCity(nextCity)
      onDropLoc('')
      onDropCityArea?.('', '')
    }
  }

  const handleDropCityChange = nextCity => {
    setDropCity(nextCity)
    onDropLoc('')
    onDropCityArea?.('', '')
  }

  const handlePickupSelect = (label, item) => {
    onPickupLoc(label)
    onPickupCityArea?.(item?.city || pickupCity, item?.area || '')

    if (returnSame) {
      onDropLoc(label)
      setDropCity(item?.city || pickupCity)
      onDropCityArea?.(item?.city || pickupCity, item?.area || '')
    }
  }

  const stateLabel = state || 'your state'

  return (
    <div className="space-y-2.5">
      <StateSelect label="State" value={state} onChange={handleStateChange} />

      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-2.5 dark:border-blue-800/30 dark:bg-blue-900/10">
        <div className="mb-2 flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-blue-500" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Pickup</span>
        </div>

        <div className="grid grid-cols-[1fr_1.5fr] gap-2">
          <CitySelect label="City" value={pickupCity} onChange={handlePickupCityChange} state={state} />

          <div>
            <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">Hub / Area</label>
            <AreaInput
              value={pickupLoc}
              onChange={value => onPickupLoc(value)}
              onSelect={handlePickupSelect}
              placeholder="Search pickup hub or landmark..."
              city={pickupCity}
              state={state}
              colorClass="text-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 py-0.5">
        <button
          onClick={() => setReturnSame(true)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition-all ${
            returnSame
              ? 'border-blue-200 bg-blue-50 text-blue-600 shadow-sm dark:border-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
              : 'border-slate-200 text-slate-400 hover:text-slate-600 dark:border-slate-700'
          }`}
        >
          <RotateCcw size={10} />
          Return to same location
        </button>

        <button
          onClick={() => setReturnSame(false)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition-all ${
            !returnSame
              ? 'border-orange-200 bg-orange-50 text-orange-600 shadow-sm dark:border-orange-700 dark:bg-orange-900/20 dark:text-orange-400'
              : 'border-slate-200 text-slate-400 hover:text-slate-600 dark:border-slate-700'
          }`}
        >
          <MapPin size={10} />
          Drop at different city
        </button>
      </div>

      <div
        className={`rounded-xl border p-2.5 ${
          returnSame
            ? 'border-slate-200/50 bg-slate-50/50 dark:border-slate-700/40 dark:bg-slate-800/20'
            : 'border-emerald-100 bg-emerald-50/50 dark:border-emerald-800/30 dark:bg-emerald-900/10'
        }`}
      >
        <div className="mb-2 flex items-center gap-1.5">
          <div className="h-2 w-2 rotate-45 rounded-sm bg-emerald-500" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Drop-off</span>
          {returnSame && <span className="ml-1 text-[9px] font-semibold text-slate-400">Same as pickup</span>}
          {!returnSame && (
            <span className="ml-1 rounded bg-orange-50 px-1.5 py-0.5 text-[9px] font-semibold text-orange-500 dark:bg-orange-900/20">
              Different city in {stateLabel}
            </span>
          )}
        </div>

        {returnSame ? (
          <div className="flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-white/50 px-3 text-[11px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900/50">
            <RotateCcw size={11} className="text-slate-400" />
            {pickupLoc || 'Will be same as pickup location'}
          </div>
        ) : (
          <div className="grid grid-cols-[1fr_1.5fr] gap-2">
            <CitySelect label={`City in ${stateLabel}`} value={dropCity} onChange={handleDropCityChange} state={state} />

            <div>
              <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">Hub / Area</label>
              <AreaInput
                value={dropLoc}
                onChange={value => onDropLoc(value)}
                onSelect={(label, item) => {
                  onDropLoc(label)
                  onDropCityArea?.(item?.city || dropCity, item?.area || '')
                }}
                placeholder="Search drop hub or landmark..."
                city={dropCity}
                state={state}
                colorClass="text-emerald-500"
              />
            </div>
          </div>
        )}
      </div>

      {!returnSame && (
        <div className="flex items-center gap-1.5 rounded-lg border border-amber-200/60 bg-amber-50/80 px-3 py-1.5 text-[9px] font-bold text-amber-700 dark:border-amber-800/30 dark:bg-amber-900/10 dark:text-amber-400">
          One-way drop available at EasyRide hubs across {stateLabel}. Extra charges may apply.
        </div>
      )}
    </div>
  )
}
