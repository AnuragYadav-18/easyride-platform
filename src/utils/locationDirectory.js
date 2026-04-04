import { CITY_COORDS } from '../data/cityCoords'
import { DEFAULT_AREAS, LOCAL_AREAS } from '../data/localAreas'
import { INDIA_DATA, STATES, getCities } from '../data/indiaData'

const SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
const COMMON_LANDMARKS = [
  'Railway Station',
  'Bus Stand',
  'Airport',
  'Metro Station',
  'Main Market',
  'City Center',
  'Civil Lines',
  'Hospital',
  'Medical College',
  'Clinic',
  'Temple',
  'Mandir',
  'Mosque',
  'Masjid',
  'Church',
  'Gurudwara',
  'Mall',
  'Shopping Complex',
  'School',
  'College',
  'University',
  'Tech Park',
  'IT Park',
  'Collectorate',
  'Court',
  'Police Station',
  'Stadium',
  'Lake',
  'Park',
  'Old City',
  'New Town',
]

const normalize = value => value?.trim().toLowerCase() || ''

function unique(items) {
  return Array.from(
    new Set(
      items
        .map(item => item?.trim())
        .filter(Boolean)
    )
  )
}

export const LOCATION_STATES = STATES

export const CITY_OPTIONS = LOCATION_STATES
  .flatMap(state =>
    getCities(state).map(city => ({
      city,
      state,
      label: `${city}, ${state}`,
      searchKey: `${city} ${state}`.toLowerCase(),
    }))
  )
  .sort((left, right) => {
    if (left.city === right.city) return left.state.localeCompare(right.state)
    return left.city.localeCompare(right.city)
  })

const CITY_COUNTS = CITY_OPTIONS.reduce((accumulator, option) => {
  accumulator[option.city] = (accumulator[option.city] || 0) + 1
  return accumulator
}, {})

const DUPLICATE_CITY_NAMES = new Set(
  Object.entries(CITY_COUNTS)
    .filter(([, count]) => count > 1)
    .map(([city]) => city)
)

const cityCoordsCache = new Map()
const pendingCityCoords = new Map()

export function getStateCities(state) {
  return getCities(state)
}

export function getCityDisplayLabel(city, state = '') {
  if (!city) return ''
  return state ? `${city}, ${state}` : city
}

export function findCityOption(city = '', state = '') {
  const normalizedCity = normalize(city)
  const normalizedState = normalize(state)

  if (!normalizedCity) return null

  return (
    CITY_OPTIONS.find(option =>
      normalize(option.city) === normalizedCity &&
      (!normalizedState || normalize(option.state) === normalizedState)
    ) ||
    CITY_OPTIONS.find(option => normalize(option.label) === normalizedCity) ||
    CITY_OPTIONS.find(option => normalize(option.city) === normalizedCity) ||
    CITY_OPTIONS.find(option =>
      normalize(option.city).includes(normalizedCity) ||
      normalizedCity.includes(normalize(option.city))
    ) ||
    null
  )
}

export function getAreaSuggestions(city, state = '') {
  if (!city) return []

  const curatedAreas = LOCAL_AREAS[city] || []
  const districts = INDIA_DATA[state]?.[city] || []
  const districtHints = districts.flatMap(district => {
    if (!district || normalize(district) === normalize(city)) return []
    return [district, `${district} Market`, `${district} Bus Stand`]
  })
  const landmarkHints = COMMON_LANDMARKS.flatMap(landmark => [
    `${city} ${landmark}`,
    `${landmark} ${city}`,
  ])

  return unique([
    ...curatedAreas,
    ...districts,
    ...districtHints,
    ...landmarkHints,
    ...DEFAULT_AREAS,
  ]).filter(item => normalize(item) !== normalize(city))
}

async function nominatimSearch(query, { signal, limit = 6, viewbox } = {}) {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: String(limit),
    countrycodes: 'in',
    addressdetails: '1',
  })

  if (viewbox) {
    params.set('viewbox', `${viewbox.west},${viewbox.north},${viewbox.east},${viewbox.south}`)
    params.set('bounded', '1')
  }

  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    signal,
    headers: { 'Accept-Language': 'en' },
  })

  if (!response.ok) return []
  return response.json()
}

function getCoordsCacheKey(city, state = '') {
  return `${normalize(city)}::${normalize(state)}`
}

export async function resolveCityCoords(city, state = '') {
  if (!city) return null

  const cacheKey = getCoordsCacheKey(city, state)
  if (cityCoordsCache.has(cacheKey)) return cityCoordsCache.get(cacheKey)

  const canUseStaticCoords = CITY_COORDS[city] && (!state || !DUPLICATE_CITY_NAMES.has(city))
  if (canUseStaticCoords) {
    cityCoordsCache.set(cacheKey, CITY_COORDS[city])
    return CITY_COORDS[city]
  }

  if (pendingCityCoords.has(cacheKey)) return pendingCityCoords.get(cacheKey)

  const pending = (async () => {
    try {
      const results = await nominatimSearch([city, state, 'India'].filter(Boolean).join(', '), { limit: 1 })
      if (!results[0]) return null

      const resolved = {
        lat: parseFloat(results[0].lat),
        lng: parseFloat(results[0].lon),
      }

      cityCoordsCache.set(cacheKey, resolved)
      return resolved
    } catch {
      return null
    } finally {
      pendingCityCoords.delete(cacheKey)
    }
  })()

  pendingCityCoords.set(cacheKey, pending)
  return pending
}

export async function resolveAreaCoords(area, city, state = '') {
  if (!area || !city) return null

  try {
    const results = await nominatimSearch([area, city, state, 'India'].filter(Boolean).join(', '), { limit: 1 })
    if (!results[0]) return null

    return {
      lat: parseFloat(results[0].lat),
      lon: parseFloat(results[0].lon),
    }
  } catch {
    return null
  }
}

function mapResult(result, fallbackCity, fallbackState) {
  const address = result.address || {}
  const placeName = result.display_name.split(',')[0]?.trim() || ''
  const area =
    address.neighbourhood ||
    address.suburb ||
    address.quarter ||
    address.road ||
    address.amenity ||
    address.shop ||
    address.leisure ||
    address.building ||
    ''
  const city =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    fallbackCity
  const state = address.state || fallbackState
  const label =
    placeName &&
    normalize(placeName) !== normalize(city) &&
    normalize(placeName) !== normalize(state)
      ? placeName
      : area || placeName || fallbackCity

  const sublabel = unique([area, city, state])
    .filter(part => normalize(part) !== normalize(label))
    .join(', ')

  return {
    label,
    sublabel: sublabel || getCityDisplayLabel(city, state),
    area: label,
    city,
    state,
    lat: parseFloat(result.lat),
    lon: parseFloat(result.lon),
    isLocal: false,
  }
}

export async function searchLocationOptions({
  query,
  city,
  state = '',
  signal,
  localLimit = 6,
  apiLimit = 6,
}) {
  const trimmedQuery = query?.trim() || ''
  if (!trimmedQuery || trimmedQuery.length < 2 || !city) return []

  const localMatches = getAreaSuggestions(city, state)
    .filter(area => normalize(area).includes(normalize(trimmedQuery)))
    .slice(0, localLimit)
    .map(area => ({
      label: area,
      sublabel: getCityDisplayLabel(city, state),
      area,
      city,
      state,
      isLocal: true,
    }))

  let apiMatches = []

  if (trimmedQuery.length >= 3) {
    try {
      const cityCoords = await resolveCityCoords(city, state)
      const searches = [
        nominatimSearch([trimmedQuery, city, state, 'India'].filter(Boolean).join(' '), { signal, limit: apiLimit }),
      ]

      if (cityCoords) {
        const radius = 0.35
        searches.push(
          nominatimSearch(trimmedQuery, {
            signal,
            limit: apiLimit,
            viewbox: {
              west: cityCoords.lng - radius,
              north: cityCoords.lat + radius,
              east: cityCoords.lng + radius,
              south: cityCoords.lat - radius,
            },
          })
        )
      }

      const resultSets = await Promise.all(searches)
      const seenKeys = new Set()
      const localLabels = new Set(localMatches.map(item => normalize(item.label)))

      apiMatches = resultSets
        .flat()
        .map(result => mapResult(result, city, state))
        .filter(item => {
          if (!item.label || localLabels.has(normalize(item.label))) return false
          const key = `${normalize(item.label)}_${item.lat?.toFixed(3)}_${item.lon?.toFixed(3)}`
          if (seenKeys.has(key)) return false
          seenKeys.add(key)
          return true
        })
        .slice(0, apiLimit)
    } catch (error) {
      if (error?.name !== 'AbortError') {
        apiMatches = []
      }
    }
  }

  const seenItems = new Set()
  return [...localMatches, ...apiMatches].filter(item => {
    const key = item.lat
      ? `${normalize(item.label)}_${item.lat.toFixed(3)}_${item.lon.toFixed(3)}`
      : `${normalize(item.label)}_${normalize(item.city)}_${normalize(item.state)}`

    if (seenItems.has(key)) return false
    seenItems.add(key)
    return true
  })
}
