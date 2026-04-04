import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Users, Fuel, Check, Star, Copy } from 'lucide-react';
import { vehicles } from '../data/vehicles';
import { calcRentalFare } from '../services/pricingService';
import { PROMO_CODES } from '../constants';
import { useApp } from '../context/AppContext';
import { useField } from '../hooks/useField';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useConfetti } from '../hooks/useConfetti';
import { useGlobalToast } from '../App';
import CustomSelect from '../components/shared/CustomSelect';
import RentalLocationPicker from '../components/shared/RentalLocationPicker';
import { useAuth } from '../context/AuthContext';

const Receipt = lazy(() => import('../components/shared/Receipt'));

const CATEGORIES = ['All','Sedan','SUV','MPV','MUV'];
const FUELS      = ['All','Petrol','Diesel','CNG','Electric'];
const SORT_OPTS  = [
  { label:'Price: Low–High', fn:(a,b)=>a.pricePerDay-b.pricePerDay },
  { label:'Price: High–Low', fn:(a,b)=>b.pricePerDay-a.pricePerDay },
  { label:'Rating',          fn:(a,b)=>b.rating-a.rating },
  { label:'Seats',           fn:(a,b)=>b.seats-a.seats },
];

export default function Rental() {
  useDocumentTitle('Rent a Car', 'Self-drive or chauffeur-driven car rentals in Bangalore. Transparent pricing, GST invoice included.');
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useGlobalToast();
  const fireConfetti = useConfetti();
  const { addBooking, addRecentView, recentViews } = useApp();
  const { currentUser } = useAuth();
  const bookingStatus = 'Pending';

  // Filters
  const [mode, setMode]         = useState('daily');
  const [category, setCategory] = useState('All');
  const [fuel, setFuel]         = useState('All');
  const [maxPrice, setMaxPrice] = useState(3500);
  const [sortLabel, setSortLabel] = useState(SORT_OPTS[0].label);
  const sortIdx = SORT_OPTS.findIndex(s => s.label === sortLabel);
  const [featureFilter, setFeatureFilter] = useState([]);

  // Vehicle selection
  const [selectedVehicle, setSelectedVehicle] = useState(
    () => id ? vehicles.find(v => v.id === Number(id)) ?? null : null
  );

  // Scroll to form when vehicle pre-selected from URL
  useEffect(() => {
    if (id && selectedVehicle) {
      const frameId = window.requestAnimationFrame(() => {
        document.getElementById('booking-form')?.scrollIntoView({ behavior:'smooth', block:'start' });
      });
      return () => window.cancelAnimationFrame(frameId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, selectedVehicle]);

  // Booking fields
  const [pickupLoc, setPickupLoc] = useState('');
  const [pickupCity, setPickupCity] = useState('');
  const [pickupArea, setPickupArea] = useState('');
  const [dropLoc, setDropLoc] = useState('');
  const [dropCity, setDropCity] = useState('');
  const [dropArea, setDropArea] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [chauffeur, setChauffeur]   = useState(false);
  const [airport, setAirport]       = useState(false);
  const [promoCode, setPromoCode]   = useState('');
  const [promoApplied, setPromoApplied] = useState(null);
  const [errors, setErrors]         = useState({});
  const [confirmed, setConfirmed]   = useState(false);
  const [bookingId, setBookingId]   = useState('');
  const [copied, setCopied]         = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const nameField  = useField('name');
  const phoneField = useField('phone');
  const emailField = useField('email');

  const today = new Date().toISOString().split('T')[0];

  const days = useMemo(() => {
    if (!pickupDate || !returnDate) return 0;
    const diff = new Date(returnDate) - new Date(pickupDate);
    if (isNaN(diff)) return 0;
    return Math.max(1, Math.ceil(diff / 86400000));
  }, [pickupDate, returnDate]);

  const fare = useMemo(() => {
    if (!selectedVehicle) return null;
    const base = calcRentalFare({ pricePerDay: selectedVehicle.pricePerDay, days: Math.max(days,1), chauffeur, airport });
    if (!promoApplied) return base;
    const disc = promoApplied.type === 'percent'
      ? Math.round(base.subtotal * promoApplied.value / 100)
      : Math.min(promoApplied.value, base.subtotal);
    const subtotal = base.subtotal - disc;
    const gst = Math.round(subtotal * 0.18);
    return { ...base, discount: disc, subtotal, gst, total: subtotal + gst };
  }, [selectedVehicle, days, chauffeur, airport, promoApplied]);

  const filtered = useMemo(() => {
    return vehicles
      .filter(v => category === 'All' || v.category === category)
      .filter(v => fuel === 'All' || v.fuel === fuel)
      .filter(v => v.pricePerDay <= maxPrice)
      .filter(v => featureFilter.every(f => v.features?.includes(f)))
      .sort(SORT_OPTS[sortIdx].fn);
  }, [category, fuel, maxPrice, sortIdx, featureFilter]);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setPromoApplied(PROMO_CODES[code]);
      toast(`Promo applied: ${PROMO_CODES[code].desc}`, 'success');
    } else {
      toast('Invalid promo code. Try: SAVE10, FIRST50, RIDE100', 'error');
    }
  };

  const validate = () => {
    const e = {};
    if (!selectedVehicle) e.vehicle = 'Please select a vehicle.';
    if (!pickupLoc)       e.pickupLoc = 'Search and select a pick-up location.';
    if (!dropLoc)         e.dropLoc = 'Search and select a drop-off location.';
    if (pickupLoc && dropLoc && pickupLoc.toLowerCase() === dropLoc.toLowerCase()) {
      e.dropLoc = 'Pick-up and drop locations must be different.';
    }
    if (!pickupDate)       e.pickupDate = 'Select pickup date.';
    if (!returnDate)       e.returnDate = 'Select return date.';
    if (pickupDate && returnDate) {
      const p = new Date(pickupDate), r = new Date(returnDate);
      if (!isNaN(p) && !isNaN(r) && r <= p) e.returnDate = 'Return must be after pickup.';
    }
    setErrors(e);
    const nOk = currentUser ? true : nameField.validate();
    const pOk = currentUser ? true : phoneField.validate();
    const eOk = currentUser ? true : emailField.validate();
    return Object.keys(e).length === 0 && nOk && pOk && eOk;
  };

  const handleConfirm = () => {
    if (!validate()) { toast('Please fix all errors before confirming.','error'); return; }
    if (submitting) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const bid = addBooking({
        vehicle: selectedVehicle.name,
        pickupLocation: pickupLoc, dropLocation: dropLoc,
        pickupDate, returnDate, days,
        chauffeur, airport,
        promoCode: promoApplied ? promoCode.toUpperCase() : null,
        customerName: currentUser ? currentUser.name : nameField.value,
        phone: currentUser ? currentUser.phone : phoneField.value,
        email: currentUser ? currentUser.email : emailField.value,
        userId: currentUser?.id || 'guest',
        status: bookingStatus,
        ...fare,
      });
      setBookingId(bid);
      setConfirmed(true);
      setSubmitting(false);
      fireConfetti();
    }, 150);
  };

  const copyId = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(bookingId);
      setCopied(true);
      toast('Booking ID copied!','success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Copy is not available on this device.','warning');
    }
  };

  const handleSelectVehicle = (v) => {
    if (!v.available) return;
    setSelectedVehicle(v);
    addRecentView(v.id);
    document.getElementById('booking-form')?.scrollIntoView({ behavior:'smooth', block:'start' });
  };

  // ── Confirmation screen ───────────────────────────────────────────────────
  if (confirmed) {
    return (
      <div className="page-bg py-6 flex items-center justify-center min-h-[calc(100vh-64px)] overflow-hidden">
        <div className="w-full max-w-[400px] px-4">
          <div className="card shadow-2xl rounded-2xl p-5 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 animate-fade-up">
             
             {/* Header */}
             <div className="text-center mb-5">
                <div className="w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner shadow-green-500/30">
                  <Check size={28} strokeWidth={3} />
                </div>
                <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white">Booking Request Sent!</h2>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">ID:</span>
                  <strong className="text-slate-800 dark:text-slate-200 font-mono text-sm">{bookingId}</strong>
                  <button onClick={copyId} className="text-accent hover:text-accent-hover p-1 transition-transform hover:scale-110">
                    {copied ? <Check size={14} className="text-green-500"/> : <Copy size={13}/>}
                  </button>
                </div>
             </div>

             {/* Compact Info Box */}
             <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 mb-5 border border-slate-100 dark:border-slate-700/60">
                <div className="flex justify-between items-center mb-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-700/80">
                   <div className="min-w-0 pr-2">
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Vehicle</p>
                     <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{selectedVehicle.name}</p>
                     <p className="text-[10px] text-orange-600 dark:text-orange-400 mt-0.5">Awaiting admin approval</p>
                   </div>
                   <div className="text-right shrink-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Estimated Total</p>
                     <p className="text-lg font-bold text-accent leading-none">₹{fare.total.toLocaleString('en-IN')}</p>
                   </div>
                </div>
                
                <div className="grid grid-cols-[1fr_auto] gap-3 items-center">
                   <div className="space-y-1.5 text-xs font-medium border-l border-slate-200 dark:border-slate-700 pl-2">
                      <p className="text-slate-700 dark:text-slate-300 line-clamp-1 relative before:content-[''] before:absolute before:-left-[9px] before:top-1.5 before:w-1.5 before:h-1.5 before:bg-accent before:rounded-full">{pickupLoc}</p>
                      <p className="text-slate-700 dark:text-slate-300 line-clamp-1 relative before:content-[''] before:absolute before:-left-[9px] before:top-1.5 before:w-1.5 before:h-1.5 before:bg-red-500 before:rounded-sm">{dropLoc}</p>
                   </div>
                   <div className="text-right bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-2 py-1.5 rounded-lg shadow-sm">
                      <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{pickupDate}</p>
                      <p className="text-[9px] font-semibold text-slate-400 uppercase">To {returnDate}</p>
                   </div>
                </div>
             </div>

             {/* Sub Info */}
             <div className="text-center mb-5 px-3 py-2 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg">
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
                  Request summary sent to <strong className="text-slate-800 dark:text-slate-200">{currentUser ? currentUser.email : emailField.value}</strong>.
                  <br/>Our team will review the booking and contact <strong className="text-slate-800 dark:text-slate-200">+91 {currentUser ? currentUser.phone : phoneField.value}</strong> within 30 mins.
                </p>
             </div>

             {/* Buttons Inline */}
             <div className="flex gap-2">
                <button onClick={() => setShowReceipt(true)} className="flex-[1] h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 text-[11px] font-bold transition shadow-sm">
                  🧾 Receipt
                </button>
                <button onClick={() => navigate('/my-bookings')} className="flex-[1] h-10 rounded-lg bg-accent text-white hover:bg-accent-hover transition flex items-center justify-center gap-1.5 text-[11px] font-bold shadow-md shadow-accent/20">
                  Bookings
                </button>
                <button onClick={() => navigate('/')} className="flex-[0.8] h-10 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition flex items-center justify-center text-[11px] font-bold shadow-md">
                  Home
                </button>
             </div>
          </div>
        </div>

        {showReceipt && (
          <Suspense fallback={null}>
            <Receipt booking={{...fare, id: bookingId, category: selectedVehicle.category, vehicle: selectedVehicle.name, pickupLocation: pickupLoc, dropLocation: dropLoc, pickupDate, returnDate, days, customerName: currentUser ? currentUser.name : nameField.value, status: bookingStatus, createdAt: new Date().toISOString()}} onClose={() => setShowReceipt(false)}/>
          </Suspense>
        )}
      </div>
    );
  }

  // Recently viewed vehicles
  const recentVehicles = recentViews.map(rid => vehicles.find(v => v.id === rid)).filter(Boolean).slice(0,3);

  return (
    <div className="page-bg min-h-screen pb-12">
      <div className="max-w-site mx-auto px-4 lg:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl text-primary mb-1">Rent a Car · Bangalore</h1>
          <p className="text-secondary text-sm">Self-drive or chauffeur-driven. Transparent pricing, GST invoice included.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — Vehicle list */}
          <div className="lg:col-span-2 space-y-6">

            {/* Recently viewed */}
            {recentVehicles.length > 0 && (
              <div className="card p-4">
                <p className="text-xs font-semibold text-secondary mb-3">Recently Viewed</p>
                <div className="flex gap-3 overflow-x-auto">
                  {recentVehicles.map(v => (
                    <button key={v.id} onClick={() => handleSelectVehicle(v)}
                      className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-colors ${
                        selectedVehicle?.id===v.id ? 'border-accent bg-blue-50 dark:bg-blue-900/15' : 'border-border hover:border-gray-300 dark:hover:border-slate-600'
                      }`}>
                      <img src={v.image} alt={v.name} className="w-12 h-8 object-cover rounded" loading="lazy"/>
                      <div>
                        <p className="text-xs font-semibold text-primary">{v.name}</p>
                        <p className="text-xs text-muted">₹{v.pricePerDay.toLocaleString('en-IN')}/day</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Ultra-Compact Filters Bar */}
            <div className="card p-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 dark:bg-slate-800 rounded p-1">
                    {['daily','hourly'].map(m => (
                      <button key={m} onClick={() => setMode(m)} className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${mode===m?'bg-white dark:bg-slate-700 text-accent shadow-sm':'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{m}</button>
                    ))}
                  </div>
                  <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>
                  <div className="flex flex-wrap gap-1">
                    {CATEGORIES.map(c => (
                      <button key={c} onClick={() => setCategory(c)} className={`px-2 py-1 text-[10px] font-bold rounded-md transition-colors ${category===c?'bg-accent/10 text-accent ring-1 ring-accent':'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>{c}</button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-grow sm:flex-grow-0">
                  <div className="w-24">
                    <CustomSelect options={FUELS} value={fuel} onChange={setFuel} placeholder="Fuel" className="h-7 text-[10px]" />
                  </div>
                  <div className="w-32">
                    <CustomSelect options={SORT_OPTS.map(s=>s.label)} value={sortLabel} onChange={setSortLabel} placeholder="Sort" className="h-7 text-[10px]" />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['Sunroof','ADAS','AC','Automatic'].map(f=>(
                    <button key={f} onClick={()=>setFeatureFilter(prev=>prev.includes(f)?prev.filter(x=>x!==f):[...prev,f])}
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded transition-colors ${featureFilter.includes(f)?'bg-accent text-white':'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                      {f}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 max-w-[200px] w-full ml-auto">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">₹{maxPrice}</span>
                  <input type="range" min={1200} max={3500} step={100} value={maxPrice}
                    onChange={e=>setMaxPrice(Number(e.target.value))} className="flex-1 h-1 bg-slate-200 rounded-full appearance-none accent-accent"/>
                  <span className="text-[9px] font-bold text-accent whitespace-nowrap">Max</span>
                </div>
              </div>
            </div>

            {/* Header info */}
            <div className="flex items-center justify-between mt-4 mb-2 px-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Showing {filtered.length} Vehicles</p>
              {filtered.length < vehicles.length && (
                <button onClick={()=>{setCategory('All');setFuel('All');setMaxPrice(3500);setFeatureFilter([]);}} className="text-[10px] font-bold text-red-500 hover:text-red-600 uppercase tracking-wider">Reset filters</button>
              )}
            </div>

            {/* List */}
            {filtered.length === 0 ? (
              <div className="card p-8 text-center bg-slate-50 dark:bg-slate-800/20 border-dashed">
                <p className="font-bold text-slate-500 mb-2">No vehicles match your active filters.</p>
                <button onClick={()=>{setCategory('All');setFuel('All');setMaxPrice(3500);setFeatureFilter([]);}} className="btn-primary text-xs py-2 px-4">Reset Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filtered.map(v => (
                  <div key={v.id} onClick={()=>handleSelectVehicle(v)}
                    className={`card flex items-center p-2 gap-3 transition-all ${
                      selectedVehicle?.id===v.id ? 'border-accent ring-1 ring-accent shadow-md bg-blue-50/20 dark:bg-blue-900/10' :
                      v.available ? 'hover:shadow-card-hover cursor-pointer border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900' : 'opacity-50 cursor-not-allowed border-slate-200 grayscale'
                    }`}>
                    
                    {/* Compact Image Left */}
                    <div className="w-[100px] shrink-0 h-[70px] relative rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800 border-none">
                      <img src={v.image} alt={v.name} className="w-full h-full object-cover" loading="lazy"/>
                      {!v.available && (
                        <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/65 flex items-center justify-center">
                          <span className="text-[9px] uppercase font-bold text-red-600 tracking-wider">Booked</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Details Right */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center h-full py-0.5">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-accent leading-none mb-0.5">{v.category}</p>
                          <h3 className="font-heading font-black text-[13px] text-slate-900 dark:text-white leading-tight truncate">{v.name}</h3>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-black text-sm text-slate-900 dark:text-white leading-none mb-0.5">₹{(mode==='hourly'?v.pricePerHour:v.pricePerDay).toLocaleString('en-IN')}</p>
                          <p className="text-[9px] uppercase tracking-widest font-bold text-slate-400 leading-none">{mode==='hourly'?'/hour':'/day'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-auto">
                        <span className="flex items-center gap-0.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-1.5 py-[2px] rounded"><Users size={9}/>{v.seats}</span>
                        <span className="flex items-center gap-0.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-1.5 py-[2px] rounded"><Fuel size={9}/>{v.fuel.slice(0,3)}</span>
                        <span className="flex items-center gap-0.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-1.5 py-[2px] rounded">{v.transmission==='Automatic'?'Auto':'Man'}</span>
                        <span className="flex items-center gap-0.5 text-[10px] font-black text-amber-500 ml-auto"><Star size={10} className="fill-amber-400 text-amber-400"/> {v.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right — Booking form */}
          <div>
            <div id="booking-form" className="card p-3.5 border-slate-200/60 lg:sticky lg:top-24">
              <h3 className="font-heading font-bold text-[13px] text-slate-800 dark:text-slate-100 mb-2 border-b border-slate-100 dark:border-slate-800 pb-1.5 flex items-center justify-between">
                <span>{selectedVehicle ? `Booking: ${selectedVehicle.name}` : 'Select a vehicle'}</span>
                {selectedVehicle && <span className="text-xs font-black text-accent">₹{selectedVehicle.pricePerDay.toLocaleString('en-IN')}<span className="text-[9px] text-slate-400 font-semibold">/d</span></span>}
              </h3>
              {errors.vehicle && <p className="text-[10px] font-semibold text-red-500 mb-1">{errors.vehicle}</p>}

              <div className="space-y-2">
                  <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-2 border border-slate-200/70 dark:border-slate-700/60">
                    <RentalLocationPicker
                      pickupLoc={pickupLoc} dropLoc={dropLoc}
                      onPickupLoc={(v) => { setPickupLoc(v); setErrors(e=>({...e, pickupLoc:''})) }}
                      onDropLoc={(v)   => { setDropLoc(v);   setErrors(e=>({...e, dropLoc:''})) }}
                      onPickupCityArea={(c, a) => { setPickupCity(c); setPickupArea(a) }}
                      onDropCityArea={(c, a)   => { setDropCity(c);   setDropArea(a) }}
                    />
                    {(errors.pickupLoc || errors.dropLoc) && (
                      <p className="text-[9px] font-bold text-red-500 mt-1 px-1">{errors.pickupLoc || errors.dropLoc}</p>
                    )}
                  </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-0.5 ml-1">Pickup Date</label>
                    <input type="date" min={today} value={pickupDate} onChange={e=>setPickupDate(e.target.value)}
                      className={`input-field h-8 text-[11px] font-bold ${errors.pickupDate?'border-red-400 shadow-sm shadow-red-500/10':''}`}/>
                  </div>
                  <div className="flex-1">
                    <label className="block text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-0.5 ml-1">Return Date</label>
                    <input type="date" min={pickupDate||today} value={returnDate} onChange={e=>setReturnDate(e.target.value)}
                      className={`input-field h-8 text-[11px] font-bold ${errors.returnDate?'border-red-400 shadow-sm shadow-red-500/10':''}`}/>
                  </div>
                </div>

                <div className="flex gap-2">
                  <label className="border border-slate-200 dark:border-slate-700/80 flex-1 rounded-lg px-2 py-1.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <div>
                      <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 block leading-none mb-0.5">Chauffeur</span>
                      <span className="text-[8px] font-bold text-slate-400 block tracking-wide">+₹1,500/d</span>
                    </div>
                    <input type="checkbox" checked={chauffeur} onChange={e=>setChauffeur(e.target.checked)} className="accent-accent w-3 h-3"/>
                  </label>
                  <label className="border border-slate-200 dark:border-slate-700/80 flex-1 rounded-lg px-2 py-1.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <div>
                      <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 block leading-none mb-0.5">Airport</span>
                      <span className="text-[8px] font-bold text-slate-400 block tracking-wide">+₹800 fixed</span>
                    </div>
                    <input type="checkbox" checked={airport} onChange={e=>setAirport(e.target.checked)} className="accent-accent w-3 h-3"/>
                  </label>
                </div>

                <div className="flex gap-1.5 items-center bg-slate-50 dark:bg-slate-800/40 p-1 rounded-lg border border-slate-200/70 dark:border-slate-700/60">
                  <input value={promoCode} onChange={e=>setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Enter Promo Code" className="bg-transparent border-none text-[10px] font-bold flex-1 px-1.5 focus:ring-0 outline-none h-6 placeholder:font-semibold placeholder:text-slate-400"/>
                  <button onClick={applyPromo} className="bg-slate-200 dark:bg-slate-700/80 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition text-[9px] font-bold px-3 h-6 rounded shrink-0 uppercase tracking-wider">Apply</button>
                </div>
                {promoApplied && <p className="text-[9px] text-green-600 font-bold px-1 -mt-0.5">✓ {promoApplied.desc} applied!</p>}

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1 ml-1 mt-1">Your Details</p>
                  {currentUser ? (
                    <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-800/30 rounded-lg p-2 flex items-center justify-between">
                      <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200 truncate pr-2">{currentUser.name}</span>
                      <span className="font-semibold text-[10px] text-slate-500 dark:text-slate-400 shrink-0">+91 {currentUser.phone}</span>
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      <input type="text" value={nameField.value} onChange={nameField.onChange} placeholder="Full Name" className="w-[30%] text-[10px] h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none font-bold"/>
                      <input type="tel" value={phoneField.value} onChange={phoneField.onChange} placeholder="Mobile" className="w-[30%] text-[10px] h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none font-bold"/>
                      <input type="email" value={emailField.value} onChange={emailField.onChange} placeholder="Email" className="flex-1 text-[10px] h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-accent outline-none font-bold"/>
                    </div>
                  )}
                </div>

                {fare && selectedVehicle && (
                  <div className="bg-slate-50/60 dark:bg-slate-800/40 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/60 text-[9px] mt-2 space-y-0.5">
                     <div className="flex justify-between font-bold"><span className="text-slate-500">Rent ({days}d)</span><span className="text-slate-800 dark:text-slate-200">₹{fare.base.toLocaleString('en-IN')}</span></div>
                     {chauffeur && <div className="flex justify-between font-bold"><span className="text-slate-500">Driver</span><span className="text-slate-800 dark:text-slate-200">₹{fare.chauffeurF.toLocaleString('en-IN')}</span></div>}
                     {airport   && <div className="flex justify-between font-bold"><span className="text-slate-500">Airport</span><span className="text-slate-800 dark:text-slate-200">₹{fare.airportF.toLocaleString('en-IN')}</span></div>}
                     <div className="flex justify-between font-bold"><span className="text-slate-500">GST (18%)</span><span className="text-slate-800 dark:text-slate-200">₹{fare.gst.toLocaleString('en-IN')}</span></div>
                     {fare.discount > 0 && <div className="flex justify-between text-green-600 font-bold border-t border-slate-200 dark:border-slate-700 mt-1 pt-1"><span>Discount</span><span>-₹{fare.discount.toLocaleString('en-IN')}</span></div>}
                     <div className="flex justify-between items-end border-t border-slate-200 dark:border-slate-700 mt-1.5 pt-1.5">
                       <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest leading-none">Total</span>
                       <span className="text-base font-black text-accent leading-none">₹{fare.total.toLocaleString('en-IN')}</span>
                     </div>
                  </div>
                )}

                <button onClick={handleConfirm} disabled={submitting || !selectedVehicle}
                  className="w-full bg-accent hover:bg-accent-hover text-white font-black text-[11px] py-2.5 rounded-lg flex items-center justify-center gap-2 uppercase tracking-widest shadow-md hover:shadow-lg transition-all mt-1 active:scale-[0.98] disabled:scale-100 disabled:opacity-60 disabled:cursor-not-allowed">
                  {submitting ? <><span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Wait…</> : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
