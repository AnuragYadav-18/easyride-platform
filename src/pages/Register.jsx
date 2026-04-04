import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Check, X, AlertCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import LocationCascade from '../components/shared/LocationCascade';
import { getStoredDarkMode, setStoredDarkMode } from '../utils/themePreference';
import BrandLogo from '../components/shared/BrandLogo';

const POST_REGISTER_REDIRECT_MS = 450;

// Password strength checker
const checkStrength = (password) => {
  const checks = {
    length:  password.length >= 8,
    upper:   /[A-Z]/.test(password),
    lower:   /[a-z]/.test(password),
    number:  /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    noSpace: !/\s/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
};

const StrengthBar = ({ score }) => {
  const levels = [
    { min: 0, label: '', color: 'bg-slate-200' },
    { min: 1, label: 'Weak 🔴', color: 'bg-red-500' },
    { min: 3, label: 'Medium 🟡', color: 'bg-yellow-500' },
    { min: 5, label: 'Strong 🟢', color: 'bg-green-500' },
    { min: 6, label: 'Very Strong 🟢', color: 'bg-green-600' },
  ];
  const level = levels.filter(l => score >= l.min).pop() || levels[0];
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1,2,3,4,5,6].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= score ? level.color : 'bg-slate-200 dark:bg-slate-700'}`}/>
        ))}
      </div>
      {level.label && <p className={`text-xs font-medium ${level.color.replace('bg-','text-')}`}>{level.label}</p>}
    </div>
  );
};

const PasswordChecklist = ({ password }) => {
  const { checks } = checkStrength(password || '');
  const items = [
    { key: 'length', label: 'Min 8 characters' },
    { key: 'upper', label: '1 uppercase letter' },
    { key: 'lower', label: '1 lowercase letter' },
    { key: 'number', label: '1 number' },
    { key: 'special', label: '1 special character' },
  ];
  return (
    <div className="mt-2 space-y-1.5">
      {items.map(({ key, label }) => (
        <div key={key} className={`flex items-center gap-1.5 text-xs ${checks[key] ? 'text-green-600 dark:text-green-400' : 'text-slate-400'}`}>
          {checks[key] ? <Check size={14} className="shrink-0"/> : <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 ml-1 mr-1 shrink-0"/>}
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};

export default function Register() {
  useDocumentTitle('Register', 'Create your EasyRide account');
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=Personal, 2=Location, 3=Confirm
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Form fields
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [phone, setPhone]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [state, setState]       = useState('');
  const [city, setCity]         = useState('');
  const [district, setDistrict] = useState('');
  const [errors, setErrors]     = useState({});
  const [emailSentOverlay, setEmailSentOverlay] = useState(false);

  const strength = checkStrength(password);
  const [dark, setDark] = useState(() => getStoredDarkMode());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    setStoredDarkMode(dark);
  }, [dark]);

  const validateStep1 = () => {
    const e = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Enter your full name (min 2 characters).';
    else if (!/^[a-zA-Z\s'-]+$/.test(name.trim())) e.name = 'Name can only contain letters and spaces.';
    if (!email.trim()) e.email = 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Enter a valid email address.';
    const digits = phone.replace(/\D/g,'');
    if (!digits) e.phone = 'Mobile number is required.';
    if (digits.length !== 10) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!/^[6-9]/.test(digits)) e.phone = 'Mobile number must start with 6, 7, 8 or 9.';
    if (strength.score < 4) e.password = 'Password is too weak. Must have uppercase, lowercase, number and special character.';
    if (password !== confirm) e.confirm = 'Passwords do not match.';
    if (password.toLowerCase().includes(name.toLowerCase().split(' ')[0])) e.password = 'Password cannot contain your name.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!state) e.state = 'Please select your state.';
    if (!city)  e.city = 'Please select your city.';
    if (!district) e.district = 'Please select your district.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    let success = false;
    try {
      await register({ name: name.trim(), email, phone: phone.replace(/\D/g,''), password, state, city, district });
      success = true;
      setEmailSentOverlay(true);
      window.setTimeout(() => {
        navigate('/login', { state: { registered: true, email } });
      }, POST_REGISTER_REDIRECT_MS);
    } catch (err) {
      setError(err.message);
      setStep(1);
    } finally {
      if (!success) setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-10 transition-colors duration-200">
      {emailSentOverlay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl flex flex-col items-center animate-fade-up">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center text-3xl mb-4 shadow-inner">
              📧
            </div>
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white mb-1">Account Created!</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm text-center">Your account is ready. Redirecting you to login.</p>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-4">Redirecting to login...</p>
          </div>
        </div>
      )}

      {/* Dark mode toggle */}
      <button
        onClick={() => setDark(d => !d)}
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-accent transition-all"
        title="Toggle dark mode"
      >
        {dark ? <Sun size={16}/> : <Moon size={16}/>}
      </button>

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/">
            <BrandLogo
              alt="EasyRide"
              size="hero"
              tone={dark ? 'inverse' : 'default'}
              framed
              className="mx-auto mb-3"
              frameClassName="shadow-[0_18px_44px_-28px_rgba(15,23,42,0.25)]"
            />
          </Link>
          <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white">Create Account</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Join EasyRide — India's trusted mobility platform</p>
        </div>

        {/* Simple Step indicator */}
        <div className="flex items-center justify-between mb-6 px-2">
          <p className="font-heading font-semibold text-sm text-blue-600">
            Step {step} of 3
          </p>
          <p className="text-sm font-medium text-slate-500">
            {step === 1 ? 'Personal Info' : step === 2 ? 'Location' : 'Confirm & Secure'}
          </p>
        </div>

        <div className="card p-6">
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-5">
              <AlertCircle size={15} className="shrink-0"/>{error}
            </div>
          )}

          {/* Step 1 — Personal Info */}
          {step === 1 && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                  <input type="text" value={name} onChange={e=>setName(e.target.value)}
                    placeholder="e.g. Anurag Yadav" autoComplete="off-autofill"
                    className={`input-field ${errors.name?'border-red-500 ring-red-500/10 focus:border-red-500':''}`}/>
                  {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.name}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Mobile Number <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">+91</span>
                    <input type="tel" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
                      placeholder="9876543210" autoComplete="off-autofill"
                      className={`input-field pl-11 ${errors.phone?'border-red-500 ring-red-500/10 focus:border-red-500':''}`}
                      inputMode="numeric" maxLength={10}/>
                  </div>
                  {errors.phone && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.phone}</p>}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address <span className="text-red-500">*</span></label>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder="name@example.com" autoComplete="off-autofill"
                  className={`input-field ${errors.email?'border-red-500 ring-red-500/10 focus:border-red-500':''}`}/>
                {errors.email && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.email}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 mt-4">
                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input type={showPass ? "text" : "password"} value={password} onChange={e=>setPassword(e.target.value)}
                      placeholder="••••••••••••" autoComplete="new-password"
                      className={`input-field pr-10 ${errors.password?'border-red-500 ring-red-500/10 focus:border-red-500':''}`}/>
                    <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.password}</p>}
                  {password && <StrengthBar score={strength.score} />}
                  {password && <PasswordChecklist password={password} />}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Confirm Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input type={showConfirm ? "text" : "password"} value={confirm} onChange={e=>setConfirm(e.target.value)}
                      placeholder="••••••••••••" autoComplete="new-password"
                      className={`input-field pr-10 ${errors.confirm?'border-red-500 ring-red-500/10 focus:border-red-500':confirm&&confirm===password?'border-green-400':''}`}/>
                    <button type="button" onClick={()=>setShowConfirm(!showConfirm)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showConfirm ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  </div>
                  {errors.confirm && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.confirm}</p>}
                </div>
              </div>

              <button onClick={handleNext} className="btn-primary w-full justify-center py-3 mt-4">
                Continue to Location →
              </button>
            </div>
          )}

          {/* Step 2 — Location */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading font-semibold text-base text-primary mb-1">Your Location</h2>
                <p className="text-xs text-secondary mb-4">Used for nearby rides and rentals</p>
              </div>

              <LocationCascade
                state={state} city={city} district={district}
                onStateChange={setState} onCityChange={setCity} onDistrictChange={setDistrict}
                errors={errors} showGPS={true}
              />

              <div className="flex gap-3 mt-2">
                <button onClick={()=>setStep(1)} className="btn-secondary flex-1 justify-center py-3">
                  ← Back
                </button>
                <button onClick={handleNext} className="btn-primary flex-1 justify-center py-3">
                  Review →
                </button>
              </div>
            </div>
          )}

          {/* Step 3 — Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-heading font-semibold text-base text-primary mb-2">Confirm Details</h2>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                {[
                  ['Full Name', name, '🔒 Locked forever'],
                  ['Email', email, null],
                  ['Mobile', `+91 ${phone}`, '🔒 Locked forever'],
                  ['State', state, null],
                  ['City', city, null],
                  ['District', district, null],
                ].map(([label, value, note]) => (
                  <div key={label} className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-muted">{label}</p>
                      {note && <p className="text-xs text-orange-500">{note}</p>}
                    </div>
                    <p className="text-sm font-medium text-primary text-right max-w-[55%]">{value}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-secondary bg-blue-50 border border-blue-200 rounded-lg p-3">
                ℹ️ Your <strong>name</strong> and <strong>mobile number</strong> cannot be changed after registration. Please verify before proceeding.
              </p>
              <div className="flex gap-3">
                <button onClick={()=>setStep(2)} className="btn-secondary flex-1 justify-center py-3">
                  ← Edit
                </button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 justify-center py-3 disabled:opacity-60">
                  {loading
                    ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Creating…</>
                    : '✅ Create Account'
                  }
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 text-center">
            <p className="text-sm text-secondary">
              Already have an account?{' '}
              <Link to="/login" className="text-accent font-medium hover:underline">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
