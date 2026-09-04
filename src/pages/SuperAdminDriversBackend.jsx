import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, LogOut, Menu, RefreshCw, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { driverApi } from '../services/driverApi';

function Shell({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;
  const menu = [
    ['/superadmin', 'Dashboard', LayoutDashboard],
    ['/superadmin/vehicles', 'Vehicles', Users],
    ['/superadmin/drivers', 'Drivers', Users],
  ];
  return <>
    {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-lg">S</div><div><p className="font-heading font-bold text-sm">{currentUser?.name}</p><p className="text-xs text-gray-400">{currentUser?.id}</p></div></div></div>
      <nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${path === to ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav>
      <div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div>
    </aside>
    <button className="lg:hidden fixed top-4 left-4 z-20 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button>
    <main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8">{children}</main>
  </>;
}

export default function SuperAdminDriversBackend() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setDrivers(await driverApi.list(true)); }
    catch (err) { setError(err.message || 'Unable to load drivers.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return <Shell><div className="max-w-6xl mx-auto space-y-5">
    <div className="flex items-center justify-between gap-3"><div><div className="flex items-center gap-2 mb-1"><Link to="/superadmin" className="text-secondary hover:text-primary"><ArrowLeft size={17} /></Link><h1 className="font-heading font-bold text-xl text-primary dark:text-white">All Drivers</h1></div><p className="text-sm text-secondary">Super Admin view of every driver and its owning admin.</p></div><button onClick={load} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button></div>
    {error && <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"><X size={16} />{error}</div>}
    <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
      {loading ? <div className="p-10 text-center text-secondary">Loading drivers…</div> : drivers.length === 0 ? <div className="p-10 text-center text-secondary text-sm">No drivers found.</div> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border dark:border-gray-700 text-left text-xs text-secondary"><th className="px-5 py-3 font-semibold">Driver</th><th className="px-5 py-3 font-semibold">Phone</th><th className="px-5 py-3 font-semibold">License</th><th className="px-5 py-3 font-semibold">Owner</th><th className="px-5 py-3 font-semibold">Rating</th><th className="px-5 py-3 font-semibold">Availability</th></tr></thead><tbody className="divide-y divide-border dark:divide-gray-700">{drivers.map((driver) => <tr key={driver.id}><td className="px-5 py-4 font-medium text-primary dark:text-white">{driver.name}</td><td className="px-5 py-4 text-secondary">{driver.phone}</td><td className="px-5 py-4 text-secondary">{driver.licenseNumber || driver.license}</td><td className="px-5 py-4 text-secondary">{driver.ownerName || driver.ownerId || '—'}</td><td className="px-5 py-4">{Number(driver.rating ?? 0).toFixed(1)}</td><td className="px-5 py-4"><span className={`badge ${driver.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{driver.available ? 'Available' : 'Unavailable'}</span></td></tr>)}</tbody></table></div>}
    </div>
  </div></Shell>;
}
