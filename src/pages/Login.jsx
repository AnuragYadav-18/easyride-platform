import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, Mail, Lock, ArrowRight, X, Sun, Moon, Shield, Star, MapPin } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getStoredDarkMode, setStoredDarkMode } from '../utils/themePreference'
import BrandLogo from '../components/shared/BrandLogo'

const ACCOUNT_LOOKUP_DELAY_MS = 120
const POST_LOGIN_REDIRECT_MS = 500

function ForgotModal({ onClose }) {
  const { accountExists, resetPassword } = useAuth()
  const [step, setStep]   = useState(1)
  const [email, setEmail] = useState('')
  const [pass,  setPass]  = useState('')
  const [conf,  setConf]  = useState('')
  const [show,  setShow]  = useState(false)
  const [err,   setErr]   = useState('')
  const [load,  setLoad]  = useState(false)

  const verify = () => {
    if (!email.trim()) { setErr('Enter your email.'); return }
    setLoad(true)
    window.setTimeout(() => {
      const found = accountExists(email)
      if (!found) { setErr('No account found.'); setLoad(false); return }
      setErr(''); setLoad(false); setStep(2)
    }, ACCOUNT_LOOKUP_DELAY_MS)
  }

  const reset = async () => {
    if (!pass)                    { setErr('Enter new password.'); return }
    if (pass.length < 8)          { setErr('Min 8 characters.'); return }
    if (!/[A-Z]/.test(pass))      { setErr('Need uppercase letter.'); return }
    if (!/[0-9]/.test(pass))      { setErr('Need a number.'); return }
    if (!/[!@#$%^&*]/.test(pass)) { setErr('Need special char (!@#$%^&*).'); return }
    if (pass !== conf)             { setErr('Passwords do not match.'); return }
    setLoad(true)
    try {
      await resetPassword(email, pass)
      setLoad(false)
      setStep(3)
    } catch (error) {
      setLoad(false)
      setErr(error.message || 'Unable to reset password.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm p-6 shadow-xl animate-fade-up border border-slate-100 dark:border-slate-800">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
              {step === 3 ? '✅ Password Reset!' : 'Reset Password'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {step===1 && 'Enter your registered email'}
              {step===2 && 'Create a strong new password'}
              {step===3 && 'You can now login with new password'}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors mt-0.5">
            <X size={20}/>
          </button>
        </div>

        {err && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
            <AlertCircle size={14} className="shrink-0"/>{err}
          </div>
        )}

        {step===1 && (
          <div className="space-y-3">
            <input type="email" value={email} onChange={e=>{setEmail(e.target.value);setErr('')}}
              placeholder="your@email.com" className="input-field" autoFocus/>
            <button onClick={verify} disabled={load} className="btn-primary w-full justify-center py-3">
              {load ? 'Verifying…' : 'Continue →'}
            </button>
          </div>
        )}

        {step===2 && (
          <div className="space-y-3">
            <div className="relative">
              <input type={show?'text':'password'} value={pass} onChange={e=>{setPass(e.target.value);setErr('')}}
                placeholder="Min 8 chars, uppercase, number, special" className="input-field pr-11" autoFocus/>
              <button type="button" onClick={()=>setShow(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show?<EyeOff size={16}/>:<Eye size={16}/>}
              </button>
            </div>
            <input type="password" value={conf} onChange={e=>{setConf(e.target.value);setErr('')}}
              placeholder="Confirm new password" className="input-field"/>
            <button onClick={reset} disabled={load} className="btn-primary w-full justify-center py-3">
              {load ? 'Resetting…' : 'Reset Password →'}
            </button>
          </div>
        )}

        {step===3 && (
          <div className="text-center space-y-4">
            <div className="text-5xl">✅</div>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Password reset! You can now login.</p>
            <button onClick={onClose} className="btn-primary w-full justify-center py-3">Login Now →</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Login() {
  useDocumentTitle('Login — EasyRide')
  const { login }   = useAuth()
  const navigate    = useNavigate()
  const location    = useLocation()
  const prefill     = location.state?.email || ''

  const [email,     setEmail]    = useState(prefill)
  const [pass,      setPass]     = useState('')
  const [show,      setShow]     = useState(false)
  const [remember,  setRemem]    = useState(false)
  const [load,      setLoad]     = useState(false)
  // Specific errors for fields instead of single string
  const [errors,    setErrors]   = useState({})
  
  const [showReg,   setShowReg]  = useState(!!location.state?.registered)
  const [forgot,    setForgot]   = useState(false)
  const [dark,      setDark]     = useState(() => getStoredDarkMode())
  const [emailReady, setEmailReady] = useState(false)
  
  // Welcome overlay
  const [welcomeUser, setWelcomeUser] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    setStoredDarkMode(dark)
  }, [dark])

  const setErr = (field, msg) => {
    setErrors(prev => ({ ...prev, [field]: msg }))
    setShowReg(false)
  }
  const clearErrs = () => setErrors({})

  const submit = async e => {
    e.preventDefault()
    clearErrs()
    let hasErr = false
    if (!email.trim()) { setErr('email', 'Email is required'); hasErr = true }
    if (!pass.trim()) { setErr('pass', 'Password is required'); hasErr = true }
    if (hasErr) return

    setLoad(true)
    try {
      const user = await login(email.trim(), pass, remember)
      setWelcomeUser(user)
      window.setTimeout(() => {
        if (location.state?.from) {
          navigate(location.state.from)
        } else if (user.role === 'superadmin') {
          navigate('/superadmin')
        } else if (user.role === 'midadmin') {
          navigate('/midadmin')
        } else {
          navigate('/greeting')
        }
      }, POST_LOGIN_REDIRECT_MS)
    } catch (err) {
      if (err.message.includes('User not found') || err.message.includes('No account')) {
        setErr('email', 'User not found')
      } else if (err.message.includes('Invalid password') || err.message.includes('Incorrect password')) {
        setErr('pass', err.message)
      } else {
        setErr('general', err.message)
      }
      setLoad(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      
      {welcomeUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl flex flex-col items-center animate-fade-up">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-accent rounded-full flex items-center justify-center text-3xl mb-4 shadow-inner">
              👋
            </div>
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white mb-1">Welcome back, {welcomeUser.name.split(' ')[0]}!</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm text-center">Redirecting to your dashboard...</p>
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

      {/* ── LEFT PANEL — Brand Hero ── */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between bg-gradient-to-br from-accent via-blue-700 to-blue-900 dark:from-slate-900 dark:via-blue-950 dark:to-slate-950 p-10 xl:p-14 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '32px 32px' }}/>
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center mb-14">
            <BrandLogo
              alt="EasyRide"
              size="hero"
              tone="inverse"
              framed
              imageClassName="!h-14 !max-w-[170px] xl:!h-16 xl:!max-w-[196px]"
              frameClassName="px-6 py-4 rounded-[28px] border-white/15 bg-white/10 dark:bg-white/10 shadow-[0_18px_44px_-28px_rgba(15,23,42,0.8)]"
            />
          </Link>
          <h2 className="font-heading font-bold text-3xl xl:text-4xl text-white leading-snug mb-4">
            Welcome back to<br/>
            <span className="text-yellow-300">EasyRide</span> ✨
          </h2>
          <p className="text-blue-100 text-base leading-relaxed max-w-sm">
            India's trusted platform for city rides, self-drive rentals, and airport transfers — across 50+ cities.
          </p>
        </div>
        <div className="relative z-10">
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { val: '50+',   label: 'Cities' },
              { val: '4.6★',  label: 'Rating' },
              { val: '1.2L+', label: 'Rides'  },
            ].map(({ val, label }) => (
              <div key={label} className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
                <p className="font-heading font-bold text-lg text-white">{val}</p>
                <p className="text-xs text-blue-200 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <div className="bg-white/10 border border-white/20 rounded-2xl p-5">
            <div className="flex text-yellow-300 text-xs mb-2">★★★★★</div>
            <p className="text-blue-100 text-sm leading-relaxed italic mb-3">"Driver was on time at 4 AM for airport pickup. Car was spotless. Absolutely reliable!"</p>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-yellow-300 flex items-center justify-center text-xs font-bold text-blue-900">R</div>
              <div>
                <p className="text-xs font-bold text-white">Ravi Kumar</p>
                <p className="text-xs text-blue-300">Bangalore · Verified Rider</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL — Form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="flex justify-center mb-7 lg:hidden">
            <Link to="/">
              <BrandLogo
                alt="EasyRide"
                size="xl"
                tone={dark ? 'inverse' : 'default'}
                framed
                frameClassName="shadow-[0_16px_38px_-24px_rgba(15,23,42,0.28)]"
              />
            </Link>
          </div>

          <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-1">Sign in</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-7">Welcome back — enter your credentials below.</p>

          {showReg && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3.5 mb-5 flex items-center justify-between gap-3 text-sm text-green-700 dark:text-green-400 font-medium">
              <span>✅ Account created! Please sign in.</span>
              <button type="button" onClick={() => setShowReg(false)} className="text-green-500 hover:text-green-700 transition-colors shrink-0"><X size={14}/></button>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4" noValidate autoComplete="off">
            <input type="text" tabIndex={-1} aria-hidden="true" style={{display:'none'}} readOnly autoComplete="off"/>
            <input type="password" tabIndex={-1} aria-hidden="true" style={{display:'none'}} readOnly autoComplete="off"/>

            {errors.general && (
              <div className="flex items-start gap-2.5 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3.5">
                <AlertCircle size={15} className="shrink-0 mt-0.5"/><span>{errors.general}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                <input
                  id="er-login-email"
                  name="er-login-email"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(prev => ({...prev, email: ''})) }}
                  onFocus={() => setEmailReady(true)}
                  placeholder="your@email.com"
                  className={`input-field pl-10 ${errors.email ? 'border-red-500 ring-red-500/10 focus:border-red-500' : ''}`}
                  autoComplete="off"
                  readOnly={!emailReady}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
                <button type="button" onClick={() => setForgot(true)} className="text-xs font-semibold text-accent hover:text-accent-hover transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                <input
                  id="er-login-pass"
                  name="er-login-pass"
                  type={show ? 'text' : 'password'}
                  value={pass}
                  onChange={e => { setPass(e.target.value); setErrors(prev => ({...prev, pass: ''})) }}
                  placeholder="Your password"
                  className={`input-field pl-10 pr-11 ${errors.pass ? 'border-red-500 ring-red-500/10 focus:border-red-500' : ''}`}
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {show ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
              {errors.pass && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12}/>{errors.pass}</p>}
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={remember} onChange={e => setRemem(e.target.checked)} className="w-4 h-4 rounded accent-accent cursor-pointer"/>
              <span className="text-sm text-slate-600 dark:text-slate-400">Keep me logged in</span>
            </label>

            <button type="submit" disabled={load} className="btn-primary w-full justify-center py-3 text-base">
              {load
                ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Signing in…</>
                : <>Sign In <ArrowRight size={17}/></>
              }
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
            <span className="text-xs text-slate-400 font-medium">NEW TO EASYRIDE?</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
          </div>

          <Link to="/register" className="btn-outline w-full justify-center py-2.5 text-sm">
            Create Free Account →
          </Link>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-5 mt-6">
            {[
              { icon: Shield, text: 'Secure login' },
              { icon: Star,   text: '4.6★ rated'   },
              { icon: MapPin, text: '50+ cities'    },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-1.5 text-xs text-slate-400">
                <Icon size={11}/> {text}
              </div>
            ))}
          </div>

          {/* Demo box */}
          <div className="mt-5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Demo Access</p>
            <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
              <p>👑 <strong className="text-slate-700 dark:text-slate-300">Super Admin:</strong> superadmin@easyride.in / SuperAdmin@1234</p>
              <p>👤 <strong className="text-slate-700 dark:text-slate-300">User:</strong> Register a new account above</p>
            </div>
          </div>
        </div>
      </div>

      {forgot && <ForgotModal onClose={() => setForgot(false)}/>}
    </div>
  )
}
