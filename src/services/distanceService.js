// Real distance between two GPS coordinates (straight line)
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371
  const toRad = d => d * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat/2)**2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2
  const straight = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return Math.max(Math.round(straight * 10) / 10, 0.1) // straight-line km
}

/**
 * Fetch real road distance from OSRM (free, no API key).
 * Returns { km, min } or null on failure.
 */
export async function fetchRoadDistance(from, to) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`
    const r = await fetch(url)
    const data = await r.json()
    if (data.routes && data.routes[0]) {
      return {
        km: Math.round(data.routes[0].distance / 100) / 10,
        min: Math.round(data.routes[0].duration / 60),
      }
    }
  } catch {}
  return null
}

// Geocode a text query → {lat, lon, label}
export async function geocode(query) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=in&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    )
    const data = await res.json()
    if (!data[0]) return null
    const a = data[0].address || {}
    const parts = [
      a.neighbourhood || a.suburb || a.road,
      a.city || a.town || a.village,
      a.state_district || a.county,
      a.state,
    ].filter(Boolean)
    return {
      lat:   parseFloat(data[0].lat),
      lon:   parseFloat(data[0].lon),
      label: parts.join(', ') || data[0].display_name.split(',').slice(0,4).join(','),
    }
  } catch { return null }
}
