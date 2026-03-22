import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, MapPin, Plane, Shield, IndianRupee, Clock, Star, Check, ArrowRight, ChevronRight, Zap, TrendingUp, Users, Phone } from 'lucide-react'
import VehicleCard from '../components/shared/VehicleCard'
import CustomSelect from '../components/shared/CustomSelect'
import { vehicles } from '../data/vehicles'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../constants'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const SERVICES = [
  { icon: Car,   title: 'Instant Rides',       desc: 'Book city rides in seconds. Real-time fare estimate, verified drivers, and live trip tracking.', link: '/ride',   bg: 'bg-blue-50 dark:bg-blue-900/20',   ic: 'text-accent',      emoji: '🚗', color: 'hover:border-blue-300' },
  { icon: MapPin, title: 'Self-Drive Rentals', desc: 'Hourly or daily car rentals. Chauffeur option available. GST invoice included in every booking.', link: '/rental', bg: 'bg-emerald-50 dark:bg-emerald-900/20', ic: 'text-emerald-600', emoji: '🔑', color: 'hover:border-emerald-300' },
  { icon: Plane, title: 'Airport Transfers',   desc: 'Fixed fares, zero surge pricing. On-time pickup guaranteed to all major Indian airports.', link: '/ride',   bg: 'bg-violet-50 dark:bg-violet-900/20',  ic: 'text-violet-600',  emoji: '✈️', color: 'hover:border-violet-300' },
]

const WHY = [
  { icon: Shield,      title: 'Verified Drivers',    desc: 'Background-checked, licensed, rated above 4.2★.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { icon: IndianRupee, title: 'Transparent Pricing', desc: 'Upfront fare. Zero hidden charges. GST receipt.', color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
  { icon: Clock,       title: 'Real-time Tracking',  desc: 'Live driver location on map with accurate ETA.', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  { icon: Check,       title: '24/7 Support',        desc: 'Call or message anytime. Under 2-min response.', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
]

const REVIEWS = [
  { name: 'Ravi Kumar',  city: 'Bangalore', rating: 5, text: 'Used EasyRide for airport pickup at 4 AM. Driver was on time, car spotless. Highly reliable!', time: '2 days ago' },
  { name: 'Priya Nair',  city: 'Kochi',     rating: 5, text: 'Rented a Creta for a weekend trip to Coorg. Pricing was exactly as quoted. Zero hidden charges.', time: '1 week ago' },
  { name: 'Anil Mehta',  city: 'Mumbai',    rating: 5, text: 'Our company books all client airport transfers via EasyRide. Professional every single time.', time: '3 days ago' },
]

// Live activity ticker — simulates real ride activity
const LIVE_ACTIVITIES = [
  '🚗 Rajesh confirmed a ride in Bangalore',
  '✅ Priya completed her Kochi airport transfer',
  '🔑 Arjun rented a Hyundai Creta in Mumbai',
  '⭐ New 5★ review: "Driver was amazing!"',
  '🚗 Suresh picked up a rider in Hyderabad',
  '✅ Anjali completed her Pune-to-Goa trip',
  '🔑 Karthik rented a Toyota Innova in Delhi',
  '📍 15 new drivers joined EasyRide today',
]

export default function Home() {
  useDocumentTitle('EasyRide — Rides & Car Rentals Across India')
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()

  const [tab, setTab]               = useState('ride')
  const [rideFrom, setRideFrom]     = useState('')
  const [rideTo, setRideTo]         = useState('')
  const [rentalCity, setRentalCity] = useState(BRAND.cities[0])
  const [rideCity, setRideCity]     = useState(BRAND.cities[0])
  const [airportCity, setAirportCity] = useState(BRAND.cities[0])
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [now, setNow]               = useState(new Date())
  const [statsAnim, setStatsAnim]   = useState({ rides: 0, drivers: 0, cities: 0 })

  const today = new Date().toISOString().split('T')[0]
  const featured = vehicles.filter(v => v.available).slice(0, 3)

  // Live clock — updates every second
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Animated stats counter on mount
  useEffect(() => {
    const duration = 1500
    const steps = 60
    const interval = duration / steps
    let step = 0
    const t = setInterval(() => {
      step++
      const progress = step / steps
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setStatsAnim({
        rides:   Math.floor(eased * 120000),
        drivers: Math.floor(eased * 8000),
        cities:  Math.floor(eased * 50),
      })
      if (step >= steps) clearInterval(t)
    }, interval)
    return () => clearInterval(t)
  }, [])

  const go = useCallback(path => {
    if (!isLoggedIn) { navigate('/login'); return }
    navigate(path)
  }, [isLoggedIn, navigate])

  const handleRideSearch   = () => go('/ride')
  const handleRentalSearch = () => go('/rental')
  const handleAirportSearch = () => go('/ride')

  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const h = now.getHours()
  const isSurge = h >= 18 && h < 21

  return (
    <div className="bg-slate-50 dark:bg-slate-950">

      {/* ── HERO ── */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent bg-accent-light dark:bg-blue-900/30 px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"/>
                  Serving {BRAND.cityCount} Indian Cities
                </span>
                {isSurge && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 px-2.5 py-1 rounded-full">
                    <Zap size={10}/> Surge Active
                  </span>
                )}
              </div>

              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl xl:text-[3.25rem] text-slate-900 dark:text-white leading-tight mb-5">
                Reliable Rides &<br/>
                <span className="text-accent">Car Rentals</span><br/>
                Across India
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-base lg:text-lg leading-relaxed mb-8 max-w-lg">
                Book city rides, airport transfers, or self-drive cars. Transparent pricing, verified drivers — no surge surprises.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3 mb-10">
                <button onClick={() => go('/ride')}   className="btn-primary px-7 py-3.5 text-sm sm:text-base">
                  <Car size={18}/> Book a Ride
                </button>
                <button onClick={() => go('/rental')} className="btn-secondary px-7 py-3.5 text-sm sm:text-base">
                  <MapPin size={18}/> Rent a Car
                </button>
              </div>

              {/* Animated Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {[
                  { val: statsAnim.cities > 0 ? `${statsAnim.cities}+` : BRAND.cityCount, label: 'Cities', color: 'text-blue-500' },
                  { val: statsAnim.rides  > 0 ? `${(statsAnim.rides/100000).toFixed(1)}L+` : BRAND.rideCount, label: 'Happy Rides', color: 'text-green-500' },
                  { val: BRAND.rating+'★', label: 'Rating', color: 'text-amber-500' },
                  { val: statsAnim.drivers > 0 ? `${statsAnim.drivers.toLocaleString()}+` : BRAND.driverCount, label: 'Drivers', color: 'text-purple-500' },
                ].map(({ val, label, color }) => (
                  <div key={label} className="text-center sm:text-left">
                    <p className={`font-heading font-bold text-xl sm:text-2xl ${color}`}>{val}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — hero image */}
            <div className="hidden lg:block">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=85"
                  alt="EasyRide — Cab in India" loading="lazy"
                  className="w-full h-[380px] object-cover"/>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold text-accent uppercase tracking-widest block mb-2">Platform Services</span>
            <h2 className="section-title">Our Services</h2>
            <p className="section-sub">Everything you need for mobility across India</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {SERVICES.map(({ icon: Icon, title, desc, link, bg, ic, color }) => (
              <div key={title} onClick={() => go(link)}
                className={`card p-6 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-200 cursor-pointer group border-2 border-transparent ${color}`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${bg} group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className={ic}/>
                </div>
                <h3 className="font-heading font-semibold text-base text-slate-900 dark:text-white mb-2 group-hover:text-accent transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4">{desc}</p>
                <span className="text-xs font-semibold text-accent flex items-center gap-1 group-hover:gap-2 transition-all">
                  Book Now <ChevronRight size={13}/>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SEARCH TABS ── */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-8 lg:py-10">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg text-slate-900 dark:text-white">Search & Book</h2>
            {isSurge && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 px-3 py-1.5 rounded-full">
                <Zap size={11}/> Peak Hour — Surge pricing active
              </span>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700 mb-6 overflow-x-auto">
            {[
              { key: 'ride',    label: '🚗 Book a Ride'     },
              { key: 'rental',  label: '🔑 Rent a Car'      },
              { key: 'airport', label: '✈️ Airport Transfer' },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`px-5 py-3 text-sm font-semibold border-b-2 -mb-px transition-all whitespace-nowrap ${
                  tab === key
                    ? 'border-accent text-accent'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'
                }`}>
                {label}
              </button>
            ))}
          </div>

          {/* Ride tab */}
          {tab === 'ride' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Pickup City</label>
                <CustomSelect options={BRAND.cities} value={rideCity} onChange={setRideCity} placeholder="Select city"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Pickup Area</label>
                <input type="text" value={rideFrom} onChange={e => setRideFrom(e.target.value)} placeholder="Area, landmark…" className="input-field"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Drop Area</label>
                <input type="text" value={rideTo} onChange={e => setRideTo(e.target.value)} placeholder="Destination…" className="input-field"/>
              </div>
              <button onClick={handleRideSearch} className="btn-primary w-full justify-center py-3">Book Ride →</button>
            </div>
          )}

          {/* Rental tab */}
          {tab === 'rental' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">City</label>
                <CustomSelect options={BRAND.cities} value={rentalCity} onChange={setRentalCity} placeholder="Select city"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Pickup Location</label>
                <input type="text" placeholder="Area, landmark…" className="input-field"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Pickup Date</label>
                <input type="date" min={today} value={pickupDate} onChange={e => setPickupDate(e.target.value)} className="input-field"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Return Date</label>
                <input type="date" min={pickupDate||today} value={returnDate} onChange={e => setReturnDate(e.target.value)} className="input-field"/>
              </div>
              <button onClick={handleRentalSearch} className="btn-primary w-full justify-center py-3">Search Cars →</button>
            </div>
          )}

          {/* Airport tab */}
          {tab === 'airport' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">City</label>
                <CustomSelect options={BRAND.cities} value={airportCity} onChange={setAirportCity} placeholder="Select city"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Your Location</label>
                <input type="text" placeholder="Pickup area, hotel…" className="input-field"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Travel Date</label>
                <input type="date" min={today} value={travelDate} onChange={e => setTravelDate(e.target.value)} className="input-field"/>
              </div>
              <button onClick={handleAirportSearch} className="btn-primary w-full justify-center py-3">Book Transfer →</button>
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURED VEHICLES ── */}
      <section className="py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-accent uppercase tracking-widest block mb-2">Verified Fleet</span>
              <h2 className="section-title">Most Booked Vehicles</h2>
              <p className="section-sub">Top picks from our verified fleet</p>
            </div>
            <button onClick={() => go('/rental')} className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors shrink-0">
              View All <ArrowRight size={15}/>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map(v => <VehicleCard key={v.id} vehicle={v}/>)}
          </div>
          <div className="text-center mt-8 sm:hidden">
            <button onClick={() => go('/rental')} className="btn-outline px-8 py-3">View All Vehicles</button>
          </div>
        </div>
      </section>

      {/* ── WHY US ── */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-accent uppercase tracking-widest block mb-2">Our Promise</span>
            <h2 className="section-title">Why Choose EasyRide?</h2>
            <p className="section-sub">Trusted by {BRAND.rideCount} customers across India</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card p-6 text-center hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 group">
                <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                  <Icon size={24} className={color}/>
                </div>
                <h3 className="font-heading font-semibold text-sm text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CITIES ── */}
      <section className="py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-bold text-accent uppercase tracking-widest block mb-2">Pan-India Coverage</span>
            <h2 className="section-title">Cities We Serve</h2>
            <p className="section-sub">Expanding across India — one city at a time</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {BRAND.cities.map(city => (
              <button key={city} onClick={() => go('/rental')}
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:border-accent hover:text-accent hover:bg-accent-light dark:hover:bg-blue-900/20 transition-all hover:-translate-y-0.5">
                <MapPin size={12} className="text-slate-400"/>{city}
              </button>
            ))}
            <div className="flex items-center px-4 py-2.5 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-400">
              + 40 more cities coming soon
            </div>
          </div>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold text-accent uppercase tracking-widest block mb-2">Real Stories</span>
            <h2 className="section-title">What Customers Say</h2>
            <p className="section-sub">Real reviews from verified riders</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map(({ name, city, text, rating, time }) => (
              <div key={name} className="card p-6 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-0.5">
                    {Array(rating).fill(0).map((_,i) => <Star key={i} size={14} className="text-amber-400 fill-amber-400"/>)}
                  </div>
                  <span className="text-xs text-slate-400">{time}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">"{text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <div className="w-9 h-9 bg-gradient-to-br from-accent to-blue-700 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-white">{name[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{name}</p>
                    <p className="text-xs text-slate-400">{city} · Verified Rider</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LIVE STATS STRIP ── */}
      <section className="py-10 lg:py-12 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { icon: Car,        val: '847',     label: 'Rides Today',   color: 'text-blue-400' },
              { icon: Users,      val: '12',      label: 'Drivers Online', color: 'text-green-400' },
              { icon: TrendingUp, val: '₹2.4L',   label: 'Revenue Today',  color: 'text-yellow-400' },
              { icon: Phone,      val: '< 2 min', label: 'Avg. Response',  color: 'text-purple-400' },
            ].map(({ icon: Icon, val, label, color }) => (
              <div key={label} className="text-center">
                <Icon size={22} className={`${color} mx-auto mb-2`}/>
                <p className={`font-heading font-bold text-2xl ${color} tabular-nums`}>{val}</p>
                <p className="text-xs text-slate-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-14 lg:py-16">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-accent via-blue-600 to-blue-700 rounded-3xl p-8 sm:p-12 lg:p-14 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32 pointer-events-none"/>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24 pointer-events-none"/>
            <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }}/>

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-200 bg-white/10 px-3 py-1.5 rounded-full mb-5">
                <Zap size={12} className="text-yellow-300"/> Limited time offer — Use code <strong className="text-white">WELCOME</strong> for 15% off
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-white mb-4">
                Ready for Your Next Ride?
              </h2>
              <p className="text-blue-100 text-sm sm:text-base mb-8 max-w-md mx-auto">
                Join {BRAND.rideCount} satisfied customers. Transparent pricing, zero hidden charges, instant confirmation.
              </p>
              <div className="flex flex-wrap gap-3 justify-center mb-8">
                <button onClick={() => go('/ride')}   className="bg-white text-accent font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors text-sm sm:text-base shadow-lg">
                  Book a Ride
                </button>
                <button onClick={() => go('/rental')} className="bg-white/15 text-white font-semibold px-8 py-3.5 rounded-xl border border-white/25 hover:bg-white/25 transition-colors text-sm sm:text-base">
                  Explore Rentals
                </button>
              </div>
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                {['No hidden charges','Instant confirmation','Cancel anytime','GST invoice'].map(f => (
                  <span key={f} className="flex items-center gap-1.5 text-xs text-blue-100">
                    <Check size={12} className="text-green-300"/>{f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
