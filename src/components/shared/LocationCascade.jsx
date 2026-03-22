import { useState } from 'react';
import { Loader, Navigation } from 'lucide-react';
import { STATES, getCities, getDistricts } from '../../data/indiaData';

export default function LocationCascade({
  state, city, district,
  onStateChange, onCityChange, onDistrictChange,
  errors = {},
  showGPS = true,
  size = 'normal',
}) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg]         = useState('');

  const cities    = getCities(state);
  const districts = getDistricts(state, city);

  const cls = `w-full border rounded-lg px-3 py-2.5 text-sm text-primary
    dark:text-white dark:bg-gray-700 focus:outline-none focus:border-accent
    focus:ring-1 focus:ring-accent/20 bg-white transition-colors
    ${size === 'small' ? 'py-2 text-xs' : ''}`;

  const handleGPS = async () => {
    if (!navigator.geolocation) {
      setGpsMsg('Geolocation not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setGpsMsg('');
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 10000 })
      );
      const { latitude: lat, longitude: lon } = pos.coords;
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await resp.json();
      const addr = data.address || {};
      const detectedState = addr.state || '';

      // Find matching state
      const matchedState = STATES.find(s =>
        s.toLowerCase() === detectedState.toLowerCase() ||
        detectedState.toLowerCase().includes(s.toLowerCase()) ||
        s.toLowerCase().includes(detectedState.toLowerCase().split(' ')[0])
      );

      if (matchedState) {
        onStateChange(matchedState);
        // Find matching city
        const detectedCity = addr.city || addr.town || addr.village || addr.county || '';
        const matchedCities = getCities(matchedState);
        const matchedCity = matchedCities.find(c =>
          c.toLowerCase().includes(detectedCity.toLowerCase().split(',')[0].trim()) ||
          detectedCity.toLowerCase().includes(c.toLowerCase())
        ) || matchedCities[0];

        if (matchedCity) {
          onCityChange(matchedCity);
          const matchedDistricts = getDistricts(matchedState, matchedCity);
          if (matchedDistricts.length > 0) {
            onDistrictChange(matchedDistricts[0]);
          }
        }
        setGpsMsg('✅ Location detected!');
      } else {
        setGpsMsg(`Detected: ${detectedState}. Please select manually.`);
      }
    } catch (err) {
      setGpsMsg('Location access denied or failed. Please select manually.');
    } finally {
      setGpsLoading(false);
      setTimeout(() => setGpsMsg(''), 3000);
    }
  };

  return (
    <div className="space-y-3">
      {showGPS && (
        <button type="button" onClick={handleGPS} disabled={gpsLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5
            border-2 border-dashed border-accent/40 rounded-lg text-accent text-sm
            font-medium hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors
            disabled:opacity-60">
          {gpsLoading
            ? <><Loader size={15} className="animate-spin" /> Detecting location…</>
            : <><Navigation size={15} /> 📍 Use Current Location</>
          }
        </button>
      )}
      {gpsMsg && (
        <p className={`text-xs text-center ${gpsMsg.startsWith('✅') ? 'text-green-600' : 'text-muted'}`}>
          {gpsMsg}
        </p>
      )}

      {/* State */}
      <div>
        <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">
          State / UT <span className="text-red-500">*</span>
        </label>
        <select value={state}
          onChange={e => { onStateChange(e.target.value); onCityChange(''); onDistrictChange(''); }}
          className={`${cls} ${errors.state ? 'border-red-400' : 'border-border dark:border-gray-600'}`}>
          <option value="">Select State…</option>
          {STATES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">
          City <span className="text-red-500">*</span>
        </label>
        <select value={city}
          onChange={e => { onCityChange(e.target.value); onDistrictChange(''); }}
          disabled={!state}
          className={`${cls} ${errors.city ? 'border-red-400' : 'border-border dark:border-gray-600'}
            ${!state ? 'opacity-50 cursor-not-allowed' : ''}`}>
          <option value="">{state ? 'Select City…' : 'Select state first'}</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
      </div>

      {/* District */}
      <div>
        <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">
          District <span className="text-red-500">*</span>
        </label>
        <select value={district}
          onChange={e => onDistrictChange(e.target.value)}
          disabled={!city}
          className={`${cls} ${errors.district ? 'border-red-400' : 'border-border dark:border-gray-600'}
            ${!city ? 'opacity-50 cursor-not-allowed' : ''}`}>
          <option value="">{city ? 'Select District…' : 'Select city first'}</option>
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district}</p>}
      </div>
    </div>
  );
}
