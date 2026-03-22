import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';

export default function ThankYou({ userName, city, state }) {
  const navigate = useNavigate();
  const [counter, setCounter] = useState(3);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCounter(c => {
        if (c <= 1) { clearInterval(timer); navigate('/'); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center text-white">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-8 shadow-2xl">

          <div className="text-5xl mb-4">🙏</div>

          <h1 className="font-heading font-bold text-3xl mb-2">Thank You!</h1>
          {userName && (
            <h2 className="font-heading font-semibold text-xl text-yellow-300 mb-4">
              {userName}
            </h2>
          )}

          <div className="w-12 h-0.5 bg-white/30 mx-auto mb-5"/>

          <p className="text-gray-300 text-sm mb-2">
            Thank you for using EasyRide.
          </p>
          <p className="text-gray-400 text-sm mb-5">
            We hope to see you again soon!
          </p>

          {city && (
            <p className="text-gray-400 text-xs mb-2">📍 {city}, {state}</p>
          )}
          <p className="text-gray-500 text-xs mb-6">{dateStr}</p>

          <div className="flex gap-3">
            <button onClick={() => navigate('/login')}
              className="flex-1 bg-accent text-white font-semibold py-3 rounded-xl hover:bg-accent-hover transition-colors text-sm">
              Login Again
            </button>
            <button onClick={() => navigate('/')}
              className="flex-1 bg-white/10 text-white font-semibold py-3 rounded-xl hover:bg-white/20 transition-colors text-sm border border-white/20">
              Home
            </button>
          </div>

          <p className="text-gray-500 text-xs mt-4">
            Redirecting in {counter}s…
          </p>
        </div>
        {/* EasyRide brand */}
        <div className="mt-6 flex items-center justify-center opacity-70">
          <img
            src={logoImg}
            alt="EasyRide"
            className="h-14 w-auto object-contain"
            style={{ filter: 'brightness(0) invert(1)', opacity: 0.85 }}
            onError={e => { e.target.style.display = 'none' }}
          />
        </div>
      </div>
    </div>
  );
}
