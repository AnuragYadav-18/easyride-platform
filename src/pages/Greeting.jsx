import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, MapPin, Star, ArrowRight, Clock, Zap, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/logo.png';

function getGreeting(h) {
  if (h >= 5  && h < 12) return { text: 'Good Morning',   emoji: '🌅', sub: 'Early bird! Have a great day.' };
  if (h >= 12 && h < 17) return { text: 'Good Afternoon', emoji: '☀️', sub: 'Hope your day is going great!' };
  if (h >= 17 && h < 21) return { text: 'Good Evening',   emoji: '🌆', sub: 'Time to wind down or ride out!' };
  return                          { text: 'Good Night',    emoji: '🌙', sub: 'Burning the midnight oil?' };
}

const QUICK_ACTIONS = [
  { icon: Car,    label: 'Book a Ride',    desc: 'Instant city rides',     path: '/ride',       color: 'bg-blue-500',   hover: 'hover:bg-blue-600' },
  { icon: MapPin, label: 'Rent a Car',     desc: 'Self-drive rentals',     path: '/rental',     color: 'bg-emerald-500', hover: 'hover:bg-emerald-600' },
  { icon: Star,   label: 'My Bookings',   desc: 'View trip history',      path: '/my-bookings',color: 'bg-purple-500', hover: 'hover:bg-purple-600' },
  { icon: Shield, label: 'My Profile',    desc: 'Update your info',       path: '/profile',    color: 'bg-orange-500', hover: 'hover:bg-orange-600' },
];

export default function Greeting() {
  const { currentUser } = useAuth();
  const { bookings = [], rideHistory = [] } = useApp();
  const navigate = useNavigate();

  const [counter, setCounter] = useState(6);
  const [now, setNow]         = useState(new Date());
  const [progress, setProgress] = useState(100);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto-redirect countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCounter(c => {
        if (c <= 1) { clearInterval(timer); navigate('/'); return 0; }
        return c - 1;
      });
      setProgress(p => Math.max(0, p - (100 / 6)));
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  const h = now.getHours();
  const greeting = getGreeting(h);
  const isSurge  = h >= 18 && h < 21;
  const totalBookings = (bookings?.length || 0) + (rideHistory?.length || 0);
  const firstName = currentUser?.name?.split(' ')[0] || 'there';

  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-slate-100 text-center">
        
        {/* Simple Brand (blue version instead of white) */}
        <img src={logoImg} alt="EasyRide" className="h-10 w-auto mx-auto mb-8 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
        
        {/* Clean Message */}
        <div className="mb-8 space-y-2">
          <div className="text-4xl mb-3">{greeting.emoji}</div>
          <h1 className="font-heading font-bold text-2xl text-slate-900">
            {greeting.text}, {firstName}!
          </h1>
          <p className="text-slate-500 text-sm">Logging you in...</p>
        </div>

        {/* Ultra-simple Loader */}
        <div className="w-full flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
        </div>

        {/* Skip action */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <button onClick={() => navigate('/')} className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors flex items-center justify-center gap-1.5 mx-auto">
            Skip to Dashboard <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
