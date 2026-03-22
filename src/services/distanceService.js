// Real distance between two GPS coordinates
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371
  const toRad = d => d * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat/2)**2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2
  const straight = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  // Road distance ~1.3x straight line, minimum 1km
  return Math.max(Math.round(straight * 1.3 * 10) / 10, 1)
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
    const parts = [a.neighbourhood || a.suburb || a.road, a.city || a.town || a.village, a.state].filter(Boolean)
    return {
      lat:   parseFloat(data[0].lat),
      lon:   parseFloat(data[0].lon),
      label: parts.join(', ') || data[0].display_name.split(',').slice(0,3).join(','),
    }
  } catch { return null }
}
