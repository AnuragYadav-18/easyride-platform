import { Users, Fuel, Settings, Star, Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'

export default function VehicleCard({ vehicle, mode = 'daily' }) {
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const { toggleFavourite, favourites = [] } = useApp()
  const price = mode === 'hourly' ? vehicle.pricePerHour : vehicle.pricePerDay
  const isFav = favourites?.includes(vehicle.id)

  const book = e => {
    e.stopPropagation()
    if (!isLoggedIn) { navigate('/login'); return }
    if (vehicle.available) navigate(`/rental/book/${vehicle.id}`)
  }

  const fav = e => {
    e.stopPropagation()
    if (!isLoggedIn) { navigate('/login'); return }
    toggleFavourite(vehicle.id)
  }

  return (
    <div onClick={() => isLoggedIn && vehicle.available && navigate(`/rental/book/${vehicle.id}`)}
      className={`card overflow-hidden transition-all duration-200 ${vehicle.available ? 'hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer' : 'opacity-75'}`}>

      {/* Image */}
      <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-700" style={{ aspectRatio: '16/10' }}>
        <img src={vehicle.image} alt={vehicle.name} loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80' }}/>
        <div className="absolute top-2 left-2 flex gap-1.5">
          {vehicle.badge && <span className="badge bg-accent text-white text-[10px]">{vehicle.badge}</span>}
          {!vehicle.available && <span className="badge bg-slate-800/80 text-white text-[10px]">Unavailable</span>}
        </div>
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/95 dark:bg-slate-900/90 px-2 py-1 rounded-lg">
          <Star size={11} className="text-amber-400 fill-amber-400"/>
          <span className="text-xs font-bold text-slate-800 dark:text-white">{vehicle.rating}</span>
          <span className="text-xs text-slate-400">({vehicle.reviews})</span>
        </div>
        <button onClick={fav}
          className="absolute bottom-2 right-2 w-8 h-8 bg-white/95 dark:bg-slate-900/90 rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform">
          <Heart size={14} className={isFav ? 'text-red-500 fill-red-500' : 'text-slate-400'}/>
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-accent uppercase tracking-wide">{vehicle.category}</p>
            <h3 className="font-heading font-semibold text-base text-slate-900 dark:text-white leading-tight mt-0.5 truncate">{vehicle.name}</h3>
          </div>
          <div className="text-right shrink-0">
            <p className="font-heading font-bold text-lg text-slate-900 dark:text-white">₹{price?.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">{mode === 'hourly' ? '/hr' : '/day'} + GST</p>
          </div>
        </div>

        <div className="flex items-center gap-3 py-2.5 border-y border-slate-100 dark:border-slate-700 mb-3">
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Users size={12}/>{vehicle.seats} Seats</span>
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Fuel size={12}/>{vehicle.fuel}</span>
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Settings size={12}/>{vehicle.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
        </div>

        <button onClick={book} disabled={!vehicle.available}
          className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
            vehicle.available
              ? 'bg-accent text-white hover:bg-accent-hover active:scale-[0.97]'
              : 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}>
          {vehicle.available ? (isLoggedIn ? 'Book Now →' : 'Login to Book') : 'Unavailable'}
        </button>
      </div>
    </div>
  )
}
