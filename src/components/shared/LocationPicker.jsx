import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, Navigation2, Crosshair, X, Loader, ChevronDown, Building2 } from 'lucide-react'
import {
  LOCATION_STATES,
  findCityOption,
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
      <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <button
        onClick={() => setOpen(value => !value)}
        className="flex h-9 w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold shadow-sm transition-colors hover:border-accent dark:border-slate-700 dark:bg-slate-900"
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

function CitySelect({ value, onChange, state, label }) {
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
      <label className="mb-0.5 ml-0.5 block text-[9px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <button
        onClick={() => state && setOpen(value => !value)}
        disabled={!state}
        className="flex h-9 w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold shadow-sm transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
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

function AreaInput({
  label,
  value,
  onChange,
  onSelect,
  placeholder,
  icon: Icon,
  colorClass,
  city,
  state,
  onGeolocate,
  geoLoading,
}) {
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
        localLimit: 6,
        apiLimit: 6,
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
      onSelect(fullLabel, null, item)
      const coords = await resolveAreaCoords(item.area, item.city, item.state)
      if (coords) onSelect(fullLabel, coords, item)
      return
    }

    onSelect(fullLabel, { lat: item.lat, lon: item.lon }, item)
  }

  const handleFocus = () => {
    if (results.length > 0) {
      setOpen(true)
      return
    }

    if (!query && city) {
      const suggestions = getAreaSuggestions(city, state)
        .slice(0, 8)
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

  const disabledPlaceholder = state ? 'Select city first' : 'Select state first'

  return (
    <div className="relative flex-1" ref={ref}>
      <label className="mb-1 ml-0.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon size={14} className={`absolute left-3 ${colorClass}`} />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={city ? placeholder : disabledPlaceholder}
          disabled={!city}
          className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-9 pr-14 text-xs font-semibold shadow-sm outline-none transition-all placeholder:font-medium placeholder:text-slate-400 focus:border-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
          autoComplete="off"
        />

        <div className="absolute right-2 flex items-center gap-1">
          {loading && <Loader size={12} className="animate-spin text-slate-400" />}
          {query && !loading && (
            <button onClick={handleClear} className="p-1.5 text-slate-400 transition-colors hover:text-slate-600">
              <X size={12} />
            </button>
          )}
          {onGeolocate && !query && city && (
            <button
              onClick={onGeolocate}
              disabled={geoLoading}
              title="Use GPS"
              className="rounded-full p-1.5 text-accent transition-colors hover:bg-blue-50 disabled:opacity-50 dark:hover:bg-blue-900/30"
            >
              {geoLoading ? <Loader size={14} className="animate-spin" /> : <Crosshair size={14} />}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="absolute z-50 mt-1 max-h-64 w-full overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <div className="max-h-64 overflow-y-auto">
            {results.map((item, index) => (
              <button
                key={`${item.label}-${index}`}
                onClick={() => handleSelect(item)}
                className="flex w-full items-start gap-3 border-b border-slate-50 px-4 py-2.5 text-left transition-colors last:border-0 hover:bg-blue-50/50 dark:border-slate-700/30 dark:hover:bg-blue-900/20"
              >
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    item.isLocal ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' : 'bg-slate-100 text-slate-400 dark:bg-slate-700/60'
                  }`}
                >
                  <MapPin size={12} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">{item.label}</p>
                  <p className="truncate text-[10px] text-slate-400">{item.sublabel}</p>
                </div>
              </button>
            ))}
          </div>

          {query.length >= 2 && !loading && results.length === 0 && (
            <div className="px-4 py-3 text-center text-xs text-slate-400">
              No areas or landmarks found in {getCityDisplayLabel(city, state)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function LocationPickerPair({
  from,
  to,
  onFrom,
  onTo,
  onFromCoords,
  onToCoords,
  onFromCityArea,
  onToCityArea,
  onSwap,
  onCityChange,
}) {
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)

  useEffect(() => {
    if (!navigator.geolocation) return undefined

    navigator.geolocation.getCurrentPosition(
      async position => {
        try {
          const { latitude: lat, longitude: lon } = position.coords
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          )
          const data = await response.json()
          const address = data.address || {}
          const detectedCity = address.city || address.town || address.village || ''
          const detectedState = address.state || ''
          const match = findCityOption(detectedCity, detectedState) || findCityOption(detectedCity)

          if (match) {
            setSelectedState(match.state)
            setSelectedCity(match.city)
            onCityChange?.(match.city, match.state)
          }
        } catch {
          return null
        }
        return null
      },
      () => {},
      { timeout: 5000 }
    )

    return undefined
  }, [onCityChange])

  const clearLocations = () => {
    onFrom('')
    onTo('')
    onFromCoords?.(null)
    onToCoords?.(null)
    onFromCityArea?.('', '')
    onToCityArea?.('', '')
  }

  const handleStateChange = nextState => {
    setSelectedState(nextState)
    setSelectedCity('')
    clearLocations()
  }

  const handleCityChange = nextCity => {
    setSelectedCity(nextCity)
    onCityChange?.(nextCity, selectedState)
    clearLocations()
  }

  const handleGeolocate = async () => {
    if (!navigator.geolocation) return

    setGeoLoading(true)

    try {
      const position = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      )

      const { latitude: lat, longitude: lon } = position.coords
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const data = await response.json()
      const address = data.address || {}
      const detectedCity = address.city || address.town || address.village || ''
      const detectedState = address.state || ''
      const area =
        address.neighbourhood ||
        address.suburb ||
        address.road ||
        address.amenity ||
        address.building ||
        ''
      const match = findCityOption(detectedCity, detectedState) || findCityOption(detectedCity)

      if (match) {
        setSelectedState(match.state)
        setSelectedCity(match.city)
        onCityChange?.(match.city, match.state)
      }

      const resolvedCity = match?.city || detectedCity || selectedCity
      const label = area ? `${area}, ${resolvedCity}` : resolvedCity

      onFrom(label)
      onFromCoords?.({ lat, lon })
      onFromCityArea?.(resolvedCity, area)
    } catch {
      return null
    } finally {
      setGeoLoading(false)
    }

    return null
  }

  const handleFromSelect = (label, coords, item) => {
    onFrom(label)
    if (coords) onFromCoords?.(coords)
    onFromCityArea?.(item?.city || selectedCity, item?.area || '')
  }

  const handleToSelect = (label, coords, item) => {
    onTo(label)
    if (coords) onToCoords?.(coords)
    onToCityArea?.(item?.city || selectedCity, item?.area || '')
  }

  const isSameError = from && to && from.toLowerCase() === to.toLowerCase()

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StateSelect value={selectedState} onChange={handleStateChange} label="State" />
        <CitySelect value={selectedCity} onChange={handleCityChange} state={selectedState} label="City" />
      </div>

      <div className="flex gap-3">
        <div className="flex shrink-0 flex-col items-center pb-4 pt-7">
          <div className="z-10 h-3 w-3 shrink-0 rounded-full border-[3px] border-blue-500 bg-white shadow-sm dark:bg-slate-900" />
          <div className="my-0.5 flex-1 border-l-[2px] border-dashed border-slate-300 dark:border-slate-600" />
          <div className="z-10 h-3 w-3 shrink-0 rotate-45 rounded-sm border-[2px] border-emerald-500 bg-emerald-500 shadow-sm" />
        </div>

        <div className="relative flex-1 space-y-3 py-1">
          <AreaInput
            label="Pick-Up"
            value={from}
            onChange={value => {
              onFrom(value)
              onFromCoords?.(null)
            }}
            onSelect={handleFromSelect}
            placeholder="Search area, landmark, hospital, temple..."
            icon={MapPin}
            colorClass="text-blue-500"
            city={selectedCity}
            state={selectedState}
            onGeolocate={handleGeolocate}
            geoLoading={geoLoading}
          />

          <AreaInput
            label="Drop-Off"
            value={to}
            onChange={value => {
              onTo(value)
              onToCoords?.(null)
            }}
            onSelect={handleToSelect}
            placeholder="Search destination, market, metro, hospital..."
            icon={Navigation2}
            colorClass="text-emerald-500"
            city={selectedCity}
            state={selectedState}
          />

          {(from || to) && (
            <button
              type="button"
              onClick={onSwap}
              title="Swap locations"
              className="absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-colors hover:border-accent hover:text-accent dark:border-slate-700 dark:bg-slate-800"
            >
              ⇄
            </button>
          )}
        </div>
      </div>

      {isSameError && (
        <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-bold text-red-600 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
          Pick-up and drop cannot be the same.
        </div>
      )}
    </div>
  )
}
