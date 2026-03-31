import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/logo.png';

function getGreeting(h) {
  if (h >= 5  && h < 12) return { text: 'Good Morning',   emoji: '🌅', sub: 'Early bird! Have a great day.' };
  if (h >= 12 && h < 17) return { text: 'Good Afternoon', emoji: '☀️', sub: 'Hope your day is going great!' };
  if (h >= 17 && h < 21) return { text: 'Good Evening',   emoji: '🌆', sub: 'Time to wind down or ride out!' };
  return                          { text: 'Good Night',    emoji: '🌙', sub: 'Burning the midnight oil?' };
}

export default function Greeting() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [counter, setCounter] = useState(6);
  const [now, setNow]         = useState(new Date());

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
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  const h = now.getHours();
  const greeting = getGreeting(h);
  const firstName = currentUser?.name?.split(' ')[0] || 'there';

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
          <p className="text-slate-500 text-sm">Logging you in. Redirecting in {counter}s...</p>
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
