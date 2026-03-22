import { useState, useCallback, useRef } from 'react';

// Nominatim free geocoding - no API key needed
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const REVERSE   = 'https://nominatim.openstreetmap.org/reverse';

export function useLocationSearch() {
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const debounceRef             = useRef(null);

  const search = useCallback((query) => {
    if (!query || query.length < 3) { setResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=6&countrycodes=in&addressdetails=1`;
        const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        const data = await res.json();
        const formatted = data.map(d => {
          const a = d.address || {};
          const parts = [
            a.neighbourhood || a.suburb || a.amenity || a.road,
            a.city || a.town || a.village || a.county,
            a.state,
          ].filter(Boolean);
          return {
            label:     parts.join(', '),
            fullLabel: d.display_name,
            lat:       parseFloat(d.lat),
            lng:       parseFloat(d.lon),
            state:     a.state || '',
            city:      a.city || a.town || a.village || '',
          };
        }).filter(d => d.label);
        setResults(formatted);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
  }, []);

  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject('Geolocation not supported'); return; }
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const { latitude: lat, longitude: lng } = pos.coords;
          const res  = await fetch(`${REVERSE}?lat=${lat}&lon=${lng}&format=json`, { headers: { 'Accept-Language': 'en' } });
          const data = await res.json();
          const a    = data.address || {};
          const label = [
            a.neighbourhood || a.suburb || a.road,
            a.city || a.town || a.village,
            a.state,
          ].filter(Boolean).join(', ');
          resolve({ label, lat, lng, state: a.state || '', city: a.city || a.town || '' });
        } catch { reject('Could not get address'); }
      }, () => reject('Location permission denied'));
    });
  }, []);

  const clear = useCallback(() => setResults([]), []);

  return { results, loading, search, clear, getCurrentLocation };
}
