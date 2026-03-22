import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import { BRAND } from '../../constants'
import logoImg from '../../assets/logo.png'

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 border-t border-slate-800 mt-20">
      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <img
                src={logoImg}
                alt="EasyRide"
                className="h-14 w-auto max-w-[200px] object-contain"
                style={{ filter: 'brightness(0) invert(1)', opacity: 0.9 }}
                onError={e => { e.target.style.display = 'none' }}
              />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Reliable rides and car rentals across India. Transparent pricing, verified drivers, 24/7 support.
            </p>
          </div>

          {/* Services */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Services</p>
            <ul className="space-y-2.5">
              {[['/ride','Book a Ride'],['/rental','Rent a Car'],['/ride','Airport Transfer'],['/rental','Outstation Trip']].map(([to,label]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-slate-400 hover:text-slate-200 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Company</p>
            <ul className="space-y-2.5">
              {[['/about','About Us'],['/contact','Contact'],['/about','Privacy Policy'],['/about','Terms']].map(([to,label]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-slate-400 hover:text-slate-200 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Contact</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MapPin size={14} className="text-accent shrink-0 mt-0.5"/>
                <span className="text-sm text-slate-400 leading-relaxed">{BRAND.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={14} className="text-accent shrink-0"/>
                <a href={`tel:${BRAND.phone}`} className="text-sm text-slate-400 hover:text-slate-200 transition-colors">{BRAND.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-accent shrink-0"/>
                <a href={`mailto:${BRAND.email}`} className="text-sm text-slate-400 hover:text-slate-200 transition-colors">{BRAND.email}</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-slate-500 text-center sm:text-left">
            © {new Date().getFullYear()} EasyRide Technologies Pvt. Ltd. · GST: {BRAND.gst}
          </p>
          <div className="flex gap-5">
            {['Privacy','Terms','Refunds'].map(l => (
              <Link key={l} to="/about" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
