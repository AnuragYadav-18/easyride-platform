import { useCallback, useEffect, useState } from 'react';
import { Car, Check, Edit, LayoutDashboard, LogOut, Menu, RefreshCw, X, XCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleApi } from '../services/vehicleApi';

function Shell({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;
  const menu = [
    ['/superadmin', 'Dashboard', LayoutDashboard],
    ['/superadmin/admins', 'Mid Admins', LayoutDashboard],
    ['/superadmin/vehicles', 'Vehicles', Car],
  ];
  return <>
    {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center font-bold text-lg">S</div><div><p className="font-heading font-bold text-sm">Super Admin</p><p className="text-xs text-gray-400">{currentUser?.email}</p></div></div></div>
      <nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${path === to ? 'bg-accent text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav>
      <div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div>
    </aside>
    <button className="lg:hidden fixed top-4 left-4 z-20 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button>
    <main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8">{children}</main>
  </>;
}

export default function SuperAdminVehiclesBackend() {
  const [vehicles, setVehicles] = useState([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setVehicles(await vehicleApi.list(true)); }
    catch (err) { setError(err.message || 'Unable to load vehicles.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const setVehicleStatus = async (vehicle, nextStatus) => {
    try { await vehicleApi.setStatus(vehicle.id, nextStatus); await load(); }
    catch (err) { setError(err.message || 'Unable to update vehicle status.'); }
  };

  const filtered = status === 'all' ? vehicles : vehicles.filter((vehicle) => vehicle.status === status);

  return <Shell><div className="max-w-7xl mx-auto space-y-5">
    <div className="flex items-center justify-between gap-3 flex-wrap"><div><h1 className="font-heading font-bold text-xl text-primary dark:text-white">Vehicles</h1><p className="text-sm text-secondary">Review every vehicle submitted by EasyRide admins.</p></div><button onClick={load} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button></div>
    {error && <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"><X size={16} />{error}</div>}
    <div className="flex gap-2 flex-wrap">{['all', 'pending', 'approved', 'rejected'].map((item) => <button key={item} onClick={() => setStatus(item)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${status === item ? 'bg-accent text-white' : 'bg-white border border-border text-secondary dark:bg-gray-800 dark:border-gray-700'}`}>{item}</button>)}</div>
    <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
      {loading ? <div className="p-10 text-center text-secondary">Loading vehicles…</div> : filtered.length === 0 ? <div className="p-10 text-center text-secondary text-sm">No vehicles found for this status.</div> : <div className="divide-y divide-border dark:divide-gray-700">{filtered.map((vehicle) => <div key={vehicle.id} className="px-5 py-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4"><div className="flex gap-4 min-w-0"><div className="w-12 h-12 shrink-0 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><Car size={21} className="text-blue-600" /></div><div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-primary dark:text-white">{vehicle.name} · {vehicle.model}</p><span className={`badge ${vehicle.status === 'approved' ? 'bg-green-100 text-green-700' : vehicle.status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-700'}`}>{vehicle.status}</span></div><p className="text-xs text-muted mt-1">Registration: {vehicle.registrationNumber} · {vehicle.category} · {vehicle.vehicleType}</p><p className="text-xs text-muted mt-1">Owner: <span className="font-medium text-primary dark:text-gray-200">{vehicle.ownerName || `Admin #${vehicle.ownerId}`}</span></p></div></div><div className="flex items-center gap-2 justify-end"><button onClick={() => setVehicleStatus(vehicle, 'APPROVED')} disabled={vehicle.status === 'approved'} className="px-3 py-2 rounded-lg text-xs font-medium bg-green-50 text-green-700 disabled:opacity-40"><Check size={14} className="inline mr-1" />Approve</button><button onClick={() => setVehicleStatus(vehicle, 'REJECTED')} disabled={vehicle.status === 'rejected'} className="px-3 py-2 rounded-lg text-xs font-medium bg-red-50 text-red-600 disabled:opacity-40"><XCircle size={14} className="inline mr-1" />Reject</button></div></div>)}</div>}
    </div>
  </div></Shell>;
}
