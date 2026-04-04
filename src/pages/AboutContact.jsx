import { useState } from 'react';
import { Shield, Users, Globe, TrendingUp, Phone, Mail, MapPin, Clock, Check, Star, Zap, Heart, Award } from 'lucide-react';
import { useField } from '../hooks/useField';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useApp } from '../context/AppContext';
import { useGlobalToast } from '../App';
import ValidatedInput from '../components/shared/ValidatedInput';
import { BRAND } from '../constants';

/* ─── ABOUT ─────────────────────────────────────── */
export function About() {
  useDocumentTitle('About Us — EasyRide');

  const WHY = [
    { icon: Zap,        title: 'Upfront Pricing',       desc: 'Zero hidden charges. What you see is what you pay.', color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { icon: Shield,     title: 'Verified Drivers',       desc: 'Background-checked, licensed, and trained.', color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { icon: Clock,      title: '24/7 Support',           desc: 'Under 2-min response, day or night.', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { icon: Award,      title: 'GST Invoiced',           desc: 'Corporate-ready billing every trip.', color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-900/20' },
    { icon: Heart,      title: 'Free Cancellation',      desc: 'Cancel up to 24 hours prior, no charge.', color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-900/20' },
    { icon: Globe,      title: '50+ Cities',             desc: 'Pan-India coverage, metros & tier-2.', color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    { icon: TrendingUp, title: 'Zero Surge on Airports', desc: 'Fixed airport fares, always.', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { icon: Users,      title: 'Corporate Accounts',     desc: 'Monthly billing, priority booking.', color: 'text-teal-500',  bg: 'bg-teal-50 dark:bg-teal-900/20' },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 py-14 text-center sm:text-left dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 lg:py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-slate-950/10 dark:from-blue-500/10 dark:via-transparent dark:to-slate-950/45" />
          <div className="absolute -left-16 top-8 h-48 w-48 rounded-full bg-white/10 blur-3xl dark:bg-blue-500/12" />
          <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/3 translate-x-1/4 rounded-full bg-cyan-300/15 blur-3xl dark:bg-cyan-400/12" />
          <div className="absolute bottom-0 left-1/3 h-40 w-40 translate-y-1/3 rounded-full bg-indigo-300/15 blur-3xl dark:bg-indigo-400/12" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-slate-50 dark:to-slate-950" />
        </div>
        <div className="relative z-10 max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 shadow-sm dark:border-blue-400/20 dark:bg-slate-900/60 dark:text-blue-100">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/> Est. {BRAND.foundedYear} · Bangalore
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-white mb-4 mt-5 leading-tight">About EasyRide</h1>
          <p className="max-w-xl text-base leading-relaxed text-blue-50 dark:text-slate-200 lg:text-lg">
            India's trusted mobility platform — connecting <strong className="text-white">{BRAND.driverCount} drivers</strong> with customers across <strong className="text-white">{BRAND.cityCount} cities</strong>.
          </p>
        </div>
      </div>

      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">

        {/* Stats — compact 4-col grid, visible on all sizes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {[
            { icon: Globe,      val: BRAND.cityCount,   label: 'Cities',           color: 'text-blue-500' },
            { icon: Users,      val: BRAND.driverCount, label: 'Verified Drivers', color: 'text-green-500' },
            { icon: TrendingUp, val: BRAND.rideCount,   label: 'Happy Customers',  color: 'text-yellow-500' },
            { icon: Star,       val: BRAND.rating+'★',  label: 'Avg. Rating',      color: 'text-orange-500' },
          ].map(({ icon: Icon, val, label, color }) => (
            <div key={label} className="card p-4 text-center hover:shadow-md transition-shadow">
              <Icon size={20} className={`${color} mx-auto mb-2`}/>
              <p className="font-heading font-bold text-xl sm:text-2xl text-slate-900 dark:text-white">{val}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Our Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10 items-center">
          <div>
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2">Our Story</p>
            <h2 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-4">How We Started</h2>
            <div className="space-y-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              <p>EasyRide was founded in <strong className="text-slate-700 dark:text-slate-300">{BRAND.foundedYear}</strong> in Bangalore with a simple mission: make mobility in India more reliable, transparent, and affordable. We started with 50 drivers and 3 cities.</p>
              <p>Today, we operate in <strong className="text-slate-700 dark:text-slate-300">{BRAND.cityCount} cities</strong> with a fleet of <strong className="text-slate-700 dark:text-slate-300">{BRAND.driverCount} verified vehicles</strong> — from budget Maruti Dzires to premium Toyota Innovas.</p>
              <p><strong className="text-slate-700 dark:text-slate-300">No hidden charges. No surge surprises.</strong> What you see is what you pay.</p>
            </div>
          </div>
          <div className="relative">
            <img src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=700&q=85" alt="EasyRide Fleet" loading="lazy" className="rounded-2xl w-full h-64 sm:h-72 object-cover border border-slate-200 dark:border-slate-700"/>
            <div className="absolute bottom-4 left-4 bg-white dark:bg-slate-800 rounded-xl px-4 py-2.5 shadow-lg flex items-center gap-2.5 border border-slate-100 dark:border-slate-700">
              <span className="text-xl font-bold text-blue-600">{BRAND.rating}★</span>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Rated Excellent</p>
                <p className="text-xs text-slate-400">{BRAND.rideCount} verified reviews</p>
              </div>
            </div>
          </div>
        </div>

        {/* Why Different */}
        <div className="mb-10">
          <div className="text-center mb-6">
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2">Our Advantages</p>
            <h2 className="font-heading font-bold text-2xl text-slate-900 dark:text-white">Why We're Different</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {WHY.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
                  <Icon size={16} className={color}/>
                </div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-1">{title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cities */}
        <div className="card p-5">
          <h2 className="font-heading font-semibold text-sm text-slate-900 dark:text-white mb-4">Cities We Serve</h2>
          <div className="flex flex-wrap gap-2">
            {BRAND.cities.map(c => (
              <span key={c} className="inline-flex items-center gap-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800 px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"/>{c}
              </span>
            ))}
            <span className="text-xs text-slate-400 px-3 py-1.5">+ 40 more cities soon</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── CONTACT ────────────────────────────────────── */
export function Contact() {
  useDocumentTitle('Contact Us — EasyRide');
  const toast = useGlobalToast();
  const { addEnquiry } = useApp();

  const nameField    = useField('name');
  const phoneField   = useField('phone');
  const emailField   = useField('email');
  const subjectField = useField('subject');
  const messageField = useField('message');

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nOk = nameField.validate(), pOk = phoneField.validate(),
          eOk = emailField.validate(), sOk = subjectField.validate(), mOk = messageField.validate();
    if (!nOk || !pOk || !eOk || !sOk || !mOk) { toast('Please fix all errors before submitting.', 'error'); return; }
    setSubmitting(true);
    window.setTimeout(() => {
      addEnquiry({ name: nameField.value, phone: phoneField.value, email: emailField.value, subject: subjectField.value, message: messageField.value });
      setSubmitting(false); setSubmitted(true);
    }, 120);
  };

  const INFO = [
    { icon: Phone,  title: 'Call Us',           val: BRAND.phone,          sub: 'Mon–Sat, 8 AM–10 PM',   color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-900/30' },
    { icon: Mail,   title: 'Email Support',      val: BRAND.email,          sub: 'Reply within 2 hours',  color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/30' },
    { icon: Clock,  title: 'Emergency Helpline', val: BRAND.phoneEmergency, sub: '24/7 · Always available', color: 'text-red-500',  bg: 'bg-red-50 dark:bg-red-900/30' },
    { icon: MapPin, title: 'Our Office',         val: 'Indiranagar, Bangalore', sub: BRAND.address,       color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-900/30' },
  ];

  if (submitted) return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="bg-blue-600 py-12">
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading font-bold text-3xl text-white">Contact Us</h1>
        </div>
      </div>
      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto card p-10 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
            <Check size={30} className="text-green-600"/>
          </div>
          <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white mb-2">Message Received! 🎉</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">Thanks, <strong className="text-slate-800 dark:text-white">{nameField.value}</strong>!</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">We'll reply to <strong className="text-slate-800 dark:text-white">{emailField.value}</strong> within 2 hours.</p>
          <p className="text-xs text-slate-400 mb-6">For urgent help call <strong>{BRAND.phone}</strong></p>
          <button onClick={() => setSubmitted(false)} className="btn-outline w-full justify-center">Send Another Message</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">

      {/* Hero */}
      <div className="bg-blue-600 pt-12 pb-24 lg:pt-16 lg:pb-32 relative overflow-hidden">
        {/* Subtle background flair */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl pointer-events-none"/>
        <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-blue-600 bg-white px-3 py-1 rounded-full mb-4 shadow-sm uppercase tracking-widest">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> Live Support Active
              </span>
              <h1 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl text-white mb-3">Contact Us</h1>
              <p className="text-blue-100 text-sm sm:text-base font-semibold max-w-sm leading-relaxed">We guarantee a response strictly within <strong className="text-white font-black">2 hours</strong> on all channels.</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 text-center min-w-[90px] shadow-xl">
                <p className="font-heading font-black text-2xl text-white leading-none">2h</p>
                <p className="text-[9px] font-black text-blue-200 uppercase tracking-widest mt-2">Response</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 text-center min-w-[90px] shadow-xl">
                <p className="font-heading font-black text-2xl text-white leading-none">24/7</p>
                <p className="text-[9px] font-black text-blue-200 uppercase tracking-widest mt-2">Emergency</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Info Cards overlapping the blue header */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 -mt-10 lg:-mt-16 relative z-20 mb-10 lg:mb-12">
          {INFO.map(({ icon: Icon, title, val, sub, color, bg }) => (
            <div key={title} className="card p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900 border-0 ring-1 ring-slate-200/50 dark:ring-slate-800">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${bg}`}>
                <Icon size={18} className={color}/>
              </div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">{title}</p>
              <p className="text-sm font-black text-slate-900 dark:text-white break-words mb-1">{val}</p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{sub}</p>
            </div>
          ))}
        </div>

        {/* Form + Promo */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 lg:gap-8 items-start">
          {/* Promo panel */}
          <div className="space-y-4">
            <div className="card p-6 bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl shadow-blue-900/10 border-0 rounded-2xl relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"/>
              <h3 className="font-heading font-black text-xl text-white mb-5 relative z-10">Why Reach Out?</h3>
              <div className="space-y-3.5 relative z-10">
                {[
                  { icon: '⚡', text: 'Instant booking assistance' },
                  { icon: '🧾', text: 'GST invoice & billing disputes' },
                  { icon: '🚗', text: 'Report driver behavior' },
                  { icon: '🏢', text: 'Corporate account setup' },
                ].map(item => (
                  <div key={item.text} className="flex items-start gap-3">
                    <span className="text-sm border border-blue-400/30 bg-blue-500/30 w-8 h-8 flex items-center justify-center rounded-lg shrink-0 shadow-inner">{item.icon}</span>
                    <span className="text-xs font-bold text-blue-50 mt-2 pb-2 border-b border-blue-400/20 w-full">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card p-6 sm:p-8 rounded-2xl border-0 ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm bg-white dark:bg-slate-900">
            <div className="mb-6 border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <h3 className="font-heading font-black text-2xl text-slate-900 dark:text-white mb-1.5">Send a Message</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">We respond within 2 hours securely</p>
            </div>
            
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <ValidatedInput label="Full Name" field={nameField} type="text" placeholder="e.g. Rahul Sharma"/>
                <ValidatedInput label="Mobile Number" field={phoneField} type="tel" placeholder="98765 43210"/>
              </div>
              <ValidatedInput label="Email Address" field={emailField} type="email" placeholder="rahul@example.com"/>
              <ValidatedInput label="Enquiry Topic" field={subjectField} type="select">
                <option value="">Select a topic…</option>
                {['Booking Support','Driver Complaint','Billing / Refund','Corporate Partnership','General Question'].map(s => <option key={s}>{s}</option>)}
              </ValidatedInput>
              <ValidatedInput label="Message Details" field={messageField} type="textarea" placeholder="Explain how we can help you..." maxLength={1000}/>
              
              <div className="pt-2">
                <button type="submit" disabled={submitting} className="w-full bg-accent hover:bg-accent-hover text-white font-black text-sm uppercase tracking-widest py-3.5 rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 active:scale-[0.99] shadow-md shadow-accent/20">
                  {submitting ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Sending…</> : '✉️ Securely Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
