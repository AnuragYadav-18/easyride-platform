import { useEffect, useRef } from 'react'
import L from 'leaflet'

// Fix broken default marker icons in bundled Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl:      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// ── Custom SVG pin icons ──────────────────────────────────────────────────────
const makeIcon = (color, label) => L.divIcon({
  className: '',
  html: `<div style="position:relative;width:36px;height:46px;filter:drop-shadow(0 2px 8px rgba(0,0,0,0.4))">
    <svg viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg" width="36" height="46">
      <path d="M18 0C8.059 0 0 8.059 0 18c0 13.5 18 28 18 28s18-14.5 18-28C36 8.059 27.941 0 18 0z" fill="${color}"/>
      <circle cx="18" cy="18" r="9" fill="white" opacity="0.95"/>
      <text x="18" y="23" text-anchor="middle" font-size="11" font-weight="700" fill="${color}" font-family="Arial,sans-serif">${label}</text>
    </svg>
  </div>`,
  iconSize:    [36, 46],
  iconAnchor:  [18, 46],
  popupAnchor: [0, -46],
})

const PICKUP_ICON = makeIcon('#2563eb', 'P')
const DROP_ICON   = makeIcon('#10b981', 'D')

const canUseMap = (map) => Boolean(map && map._container && !map._removed)

function safeRemoveLayer(map, layerRef) {
  if (!canUseMap(map) || !layerRef.current) return
  try {
    if (map.hasLayer(layerRef.current)) map.removeLayer(layerRef.current)
  } catch {}
  layerRef.current = null
}

/**
 * Fetch actual route from OSRM (free, no API key needed).
 * Returns GeoJSON coordinates for the real road path.
 */
async function fetchRoute(from, to) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
    const r = await fetch(url)
    const data = await r.json()
    if (data.routes && data.routes[0]) {
      const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]])
      return {
        coords,
        distance: data.routes[0].distance, // meters
        duration: data.routes[0].duration,  // seconds
      }
    }
  } catch {}
  return null
}

/**
 * Draw route on the map. First tries OSRM real route, falls back to curved line.
 */
async function drawRoute(map, from, to, routeRef) {
  safeRemoveLayer(map, routeRef)
  if (!canUseMap(map)) return

  // Try OSRM real route
  const route = await fetchRoute(from, to)
  if (route && route.coords.length > 0 && canUseMap(map)) {
    routeRef.current = L.polyline(route.coords, {
      color: '#2563eb', weight: 4, opacity: 0.75,
      lineCap: 'round', lineJoin: 'round',
    }).addTo(map)
  } else if (canUseMap(map)) {
    // Fallback: curved dashed line
    const midLat = (from[0] + to[0]) / 2 + (to[1] - from[1]) * 0.15
    const midLng = (from[1] + to[1]) / 2 - (to[0] - from[0]) * 0.15
    routeRef.current = L.polyline([from, [midLat, midLng], to], {
      color: '#0f172a', weight: 4, opacity: 0.6, dashArray: '8 8',
      lineCap: 'round', lineJoin: 'round',
    }).addTo(map)
  }

  if (canUseMap(map)) {
    map.fitBounds(L.latLngBounds([from, to]).pad(0.25), { animate: true, duration: 0.8 })
  }
}

// ── RideMap ───────────────────────────────────────────────────────────────────
// Now uses REAL lat/lng coordinates from geocoded search results.
// Props:
//   fromCoords: { lat, lon } — real GPS coordinates from geocoding
//   toCoords:   { lat, lon } — real GPS coordinates from geocoding
//   fromLabel:  string — display label for popup
//   toLabel:    string — display label for popup
//
// Legacy props (still supported for backwards compat):
//   fromCity, fromArea, toCity, toArea, focusCity
export default function RideMap({
  fromCoords, toCoords,
  fromLabel, toLabel,
  fromCity, fromArea, toCity, toArea, focusCity,
  className = ''
}) {
  const mapDiv    = useRef(null)
  const mapInst   = useRef(null)
  const fromPin   = useRef(null)
  const toPin     = useRef(null)
  const routeLine = useRef(null)

  // Init map once
  useEffect(() => {
    if (mapInst.current || !mapDiv.current) return

    const indiaBounds = L.latLngBounds([6.5, 68.1], [35.5, 97.4])

    const m = L.map(mapDiv.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      minZoom: 4,
      maxBounds: indiaBounds,
      maxBoundsViscosity: 1.0,
      zoomControl: true,
      attributionControl: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(m)

    L.control.attribution({ prefix: false, attribution: '© OpenStreetMap' }).addTo(m)

    mapInst.current = m

    const resizeTimer = setTimeout(() => {
      if (!canUseMap(m)) return
      m.invalidateSize()
      m.fitBounds(indiaBounds.pad(-0.2), { animate: true })
    }, 400)

    return () => {
      clearTimeout(resizeTimer)
      try { m.stop() } catch {}
      safeRemoveLayer(m, routeLine)
      safeRemoveLayer(m, fromPin)
      safeRemoveLayer(m, toPin)
      try { m.closePopup() } catch {}
      try { m.remove() } catch {}
      mapInst.current = null
    }
  }, [])

  // Pickup pin — uses REAL coordinates
  useEffect(() => {
    const m = mapInst.current; if (!m) return
    safeRemoveLayer(m, fromPin)

    if (!fromCoords || !fromCoords.lat) {
      safeRemoveLayer(m, routeLine)
      return
    }
    const pos = [fromCoords.lat, fromCoords.lon]
    const popupLabel = fromLabel || [fromArea, fromCity].filter(Boolean).join(', ') || 'Pickup'

    fromPin.current = L.marker(pos, { icon: PICKUP_ICON })
      .bindPopup(`<b style="color:#2563eb">📍 Pickup</b><br/>${popupLabel}`, { offset: [0, -44] })
      .addTo(m)

    if (toCoords && toCoords.lat) {
      const toPos = [toCoords.lat, toCoords.lon]
      drawRoute(m, pos, toPos, routeLine)
    } else if (canUseMap(m)) {
      m.flyTo(pos, 15, { animate: true, duration: 0.8 })
    }
  }, [fromCoords, fromLabel, fromArea, fromCity, toCoords])

  // Drop pin — uses REAL coordinates
  useEffect(() => {
    const m = mapInst.current; if (!m) return
    safeRemoveLayer(m, toPin)
    safeRemoveLayer(m, routeLine)

    if (!toCoords || !toCoords.lat) return
    const pos = [toCoords.lat, toCoords.lon]
    const popupLabel = toLabel || [toArea, toCity].filter(Boolean).join(', ') || 'Drop'

    toPin.current = L.marker(pos, { icon: DROP_ICON })
      .bindPopup(`<b style="color:#10b981">🏁 Drop</b><br/>${popupLabel}`, { offset: [0, -44] })
      .addTo(m)

    if (fromCoords && fromCoords.lat) {
      const fromPos = [fromCoords.lat, fromCoords.lon]
      drawRoute(m, fromPos, pos, routeLine)
    } else if (canUseMap(m)) {
      m.flyTo(pos, 15, { animate: true, duration: 0.8 })
    }
  }, [toCoords, toLabel, toArea, toCity, fromCoords])

  const hasFrom = fromCoords && fromCoords.lat
  const hasTo = toCoords && toCoords.lat

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg ${className}`}>
      <div ref={mapDiv} style={{ height: '100%', minHeight: 380, width: '100%' }} />

      {/* Location chips overlay */}
      {(hasFrom || hasTo) && (
        <div className="absolute bottom-3 left-3 z-[1000] space-y-1.5 pointer-events-none">
          {hasFrom && (
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg px-2.5 py-1.5 shadow-md text-xs font-semibold text-blue-700 dark:text-blue-300">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
              {fromLabel || [fromArea, fromCity].filter(Boolean).join(', ') || 'Pickup'}
            </div>
          )}
          {hasTo && (
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-lg px-2.5 py-1.5 shadow-md text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              {toLabel || [toArea, toCity].filter(Boolean).join(', ') || 'Drop'}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!hasFrom && !hasTo && (
        <div className="absolute inset-0 flex items-end justify-center pb-6 pointer-events-none z-[1000]">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl px-5 py-3 text-center shadow-xl border border-slate-200/50 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">🗺️ Search a location to see it on the map</p>
          </div>
        </div>
      )}
    </div>
  )
}
