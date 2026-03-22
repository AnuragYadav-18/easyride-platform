import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { getCityCoords } from '../../data/cityCoords'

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

// ── Local area coordinate offsets (relative to city center) ──────────────────
const OFFSETS = {
  'Koramangala':      [ 0.0120,  0.0180],
  'Indiranagar':      [ 0.0270,  0.0350],
  'Whitefield':       [ 0.0150,  0.0780],
  'BTM Layout':       [ 0.0050,  0.0200],
  'HSR Layout':       [ 0.0000,  0.0270],
  'Marathahalli':     [ 0.0100,  0.0620],
  'Electronic City':  [-0.0450,  0.0380],
  'Jayanagar':        [-0.0150,  0.0080],
  'JP Nagar':         [-0.0220, -0.0030],
  'Bellandur':        [-0.0020,  0.0460],
  'MG Road':          [ 0.0200,  0.0000],
  'Hebbal':           [ 0.0570, -0.0100],
  'Yelahanka':        [ 0.0850, -0.0200],
  'Rajajinagar':      [ 0.0300, -0.0450],
  'Malleswaram':      [ 0.0350, -0.0280],
  'Basavanagudi':     [-0.0100, -0.0120],
  'Banjara Hills':    [ 0.0100, -0.0150],
  'Jubilee Hills':    [ 0.0050, -0.0230],
  'Gachibowli':       [-0.0150, -0.0480],
  'HITEC City':       [ 0.0050, -0.0410],
  'T Nagar':          [-0.0100,  0.0020],
  'Anna Nagar':       [ 0.0230, -0.0140],
  'Velachery':        [-0.0270,  0.0200],
  'Adyar':            [-0.0300,  0.0080],
  'Besant Nagar':     [-0.0350,  0.0120],
  'Andheri':          [ 0.0800, -0.0100],
  'Bandra':           [ 0.0400, -0.0050],
  'Powai':            [ 0.0550,  0.0650],
  'Lower Parel':      [-0.0120, -0.0100],
  'Kothrud':          [-0.0350, -0.0380],
  'Hinjewadi':        [-0.0100, -0.0780],
  'Connaught Place':  [-0.0050,  0.0020],
  'Karol Bagh':       [-0.0080, -0.0240],
  'Hauz Khas':        [-0.0420, -0.0230],
  'Edapally':         [ 0.0350,  0.0150],
  'Kakkanad':         [ 0.0480,  0.0550],
  'Vyttila':          [ 0.0120,  0.0080],
  'Gomti Nagar':      [ 0.0200,  0.0450],
  'Hazratganj':       [ 0.0080, -0.0020],
  'DLF Cyber City':   [-0.0120, -0.0380],
  'Golf Course Road': [-0.0380,  0.0020],
  'Sector 18':        [-0.0180,  0.0350],
  'Gokulam':          [-0.0150, -0.0220],
  'Jayanagara':       [-0.0100, -0.0050],
  'Kuvempunagar':     [ 0.0180, -0.0130],
  'Arera Colony':     [ 0.0100, -0.0080],
  'MP Nagar':         [-0.0050, -0.0250],
  'Vijay Nagar':      [-0.0120, -0.0380],
  'Palasia':          [ 0.0060, -0.0200],
  'Sector 17':        [-0.0100,  0.0050],
  'Sector 22':        [ 0.0080, -0.0120],
}

function areaCoord(city, area) {
  const base = getCityCoords(city)
  const off  = OFFSETS[area] ||
    [(Math.random() - 0.5) * 0.07, (Math.random() - 0.5) * 0.07]
  return [base.lat + off[0], base.lng + off[1]]
}

async function drawRoute(map, from, to, routeRef) {
  if (routeRef.current) { map.removeLayer(routeRef.current); routeRef.current = null }
  
  try {
    // OSRM Routing API (Free, no key)
    // OSRM expects: longitude,latitude
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
    const res = await fetch(url)
    const data = await res.json()
    
    if (data.routes && data.routes.length > 0) {
      // GeoJSON has coordinates in [lng, lat]
      const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]])
      routeRef.current = L.polyline(coords, {
        color: '#0f172a', // sleek dark slate line
        weight: 4, 
        opacity: 0.9,
        lineCap: 'round', 
        lineJoin: 'round',
      }).addTo(map)
      map.fitBounds(L.latLngBounds(coords).pad(0.15), { animate: true, duration: 0.8 })
      return
    }
  } catch (err) {
    console.error('OSRM route failed, falling back to straight line', err)
  }

  // Fallback to curved dashed line
  const midLat = (from[0] + to[0]) / 2 + (to[1] - from[1]) * 0.15
  const midLng = (from[1] + to[1]) / 2 - (to[0] - from[0]) * 0.15
  routeRef.current = L.polyline([from, [midLat, midLng], to], {
    color: '#0f172a', weight: 4, opacity: 0.6, dashArray: '8 8',
    lineCap: 'round', lineJoin: 'round',
  }).addTo(map)
  map.fitBounds(L.latLngBounds([from, to]).pad(0.28), { animate: true, duration: 0.8 })
}

// ── RideMap ───────────────────────────────────────────────────────────────────
export default function RideMap({ fromCity, fromArea, toCity, toArea, focusCity, className = '' }) {
  const mapDiv    = useRef(null)
  const mapInst   = useRef(null)
  const fromPin   = useRef(null)
  const toPin     = useRef(null)
  const routeLine = useRef(null)

  // Init map once
  useEffect(() => {
    if (mapInst.current || !mapDiv.current) return
    
    // Bounding Box to strictly lock map to India
    const indiaBounds = L.latLngBounds([6.5, 68.1], [35.5, 97.4])
    
    const m = L.map(mapDiv.current, {
      center: [20.5937, 78.9629], 
      zoom: 5,
      minZoom: 4,
      maxBounds: indiaBounds,
      maxBoundsViscosity: 1.0,
      zoomControl: true, // Show controls for usability
      attributionControl: false,
    })
    
    // Fallback to highly reliable OpenStreetMap tiles (CartoDB might block/fail locally)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
      maxZoom: 19 
    }).addTo(m)
    
    L.control.attribution({ prefix: false, attribution: '© OpenStreetMap' }).addTo(m)
    
    mapInst.current = m
    
    // Fix resize bugs in flex/grid layouts
    setTimeout(() => {
      m.invalidateSize()
      m.fitBounds(indiaBounds.pad(-0.2), { animate: true })
    }, 400)
    
    return () => { m.remove(); mapInst.current = null }
  }, [])

  // Focus on city when no pins yet
  useEffect(() => {
    const m = mapInst.current; if (!m) return
    if (fromArea || toArea) return
    if (focusCity) {
      const { lat, lng } = getCityCoords(focusCity)
      m.flyTo([lat, lng], 12, { animate: true, duration: 1 })
    }
  }, [focusCity, fromArea, toArea])

  // Pickup pin
  useEffect(() => {
    const m = mapInst.current; if (!m) return
    if (fromPin.current) { m.removeLayer(fromPin.current); fromPin.current = null }
    if (!fromCity || !fromArea) {
      if (routeLine.current) { m.removeLayer(routeLine.current); routeLine.current = null }
      return
    }
    const pos = areaCoord(fromCity, fromArea)
    fromPin.current = L.marker(pos, { icon: PICKUP_ICON })
      .bindPopup(`<b style="color:#2563eb">📍 Pickup</b><br/>${fromArea}, ${fromCity}`, { offset: [0, -44] })
      .addTo(m).openPopup()
    if (toPin.current) {
      const tp = toPin.current.getLatLng()
      drawRoute(m, pos, [tp.lat, tp.lng], routeLine)
    } else { m.flyTo(pos, 13, { animate: true, duration: 0.8 }) }
  }, [fromCity, fromArea])

  // Drop pin
  useEffect(() => {
    const m = mapInst.current; if (!m) return
    if (toPin.current) { m.removeLayer(toPin.current); toPin.current = null }
    if (routeLine.current) { m.removeLayer(routeLine.current); routeLine.current = null }
    if (!toCity || !toArea) return
    const pos = areaCoord(toCity, toArea)
    toPin.current = L.marker(pos, { icon: DROP_ICON })
      .bindPopup(`<b style="color:#10b981">🏁 Drop</b><br/>${toArea}, ${toCity}`, { offset: [0, -44] })
      .addTo(m).openPopup()
    if (fromPin.current) {
      const fp = fromPin.current.getLatLng()
      drawRoute(m, [fp.lat, fp.lng], pos, routeLine)
    } else { m.flyTo(pos, 13, { animate: true, duration: 0.8 }) }
  }, [toCity, toArea])

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg ${className}`}>
      <div ref={mapDiv} style={{ height: '100%', minHeight: 380, width: '100%' }}/>

      {/* Location chips overlay */}
      {(fromArea || toArea) && (
        <div className="absolute bottom-3 left-3 z-[1000] space-y-1.5 pointer-events-none">
          {fromArea && (
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg px-2.5 py-1.5 shadow-md text-xs font-semibold text-blue-700 dark:text-blue-300">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"/>
              {fromArea}, {fromCity}
            </div>
          )}
          {toArea && (
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-lg px-2.5 py-1.5 shadow-md text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"/>
              {toArea}, {toCity}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!fromArea && !toArea && (
        <div className="absolute inset-0 flex items-end justify-center pb-6 pointer-events-none z-[1000]">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl px-5 py-3 text-center shadow-xl border border-slate-200/50 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">🗺️ Select pickup &amp; drop to see route</p>
          </div>
        </div>
      )}
    </div>
  )
}
