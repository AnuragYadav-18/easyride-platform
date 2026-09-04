import { useCallback, useEffect, useState } from 'react';
import { Car, LayoutDashboard, LogOut, Menu, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleApi } from '../services/vehicleApi';
import { driverApi } from '../services/driverApi';

function Shell({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;
  const menu = [['/midadmin', 'Dashboard', LayoutDashboard], ['/midadmin/vehicles', 'My Vehicles', Car], ['/midadmin/drivers', 'My Drivers', Users]];
  return <>
    <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}><div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-lg">M</div><div><p className="font-heading font-bold text-sm">{currentUser?.name}</p><p className="text-xs text-gray-400">{currentUser?.id}</p></div></div></div><nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${path === to ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav><div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div></aside>
    <button className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button>
    <main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8">{children}</main>
  </>;
}

export default function MidAdminDashboardBackend() {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState('');
  const load = useCallback(async () => { try { const [v, d] = await Promise.all([vehicleApi.list(false), driverApi.list(false)]); setVehicles(v); setDrivers(d); } catch (err) { setError(err.message || 'Unable to load dashboard.'); } }, []);
  useEffect(() => { load(); }, [load]);
  const stats = [['My Vehicles', vehicles.length, 'bg-blue-500'], ['Approved', vehicles.filter(v => v.status === 'approved').length, 'bg-green-500'], ['Pending', vehicles.filter(v => v.status === 'pending').length, 'bg-orange-500'], ['My Drivers', drivers.length, 'bg-purple-500']];
  return <Shell><div className="space-y-6"><h1 className="font-heading font-bold text-xl text-primary dark:text-white">Dashboard</h1>{error && <p className="text-sm text-red-500">{error}</p>}<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([label, value, color]) => <div key={label} className="card dark:bg-gray-800 dark:border-gray-700 p-4"><div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center mb-3`}><Car size={16} className="text-white" /></div><p className="font-heading font-bold text-xl text-primary dark:text-white">{value}</p><p className="text-xs text-muted">{label}</p></div>)}</div><div className="card dark:bg-gray-800 dark:border-gray-700 p-5"><h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">My Recent Vehicles</h2>{vehicles.length === 0 ? <p className="text-secondary text-sm">No vehicles added yet. <Link to="/midadmin/vehicles" className="text-accent">Add one →</Link></p> : <div className="space-y-3">{vehicles.slice(0, 5).map(v => <div key={v.id} className="flex items-center justify-between py-2 border-b border-border dark:border-gray-700 last:border-0"><div><p className="text-sm font-medium text-primary dark:text-white">{v.name}</p><p className="text-xs text-muted">{v.category} · {v.vehicleType}</p></div><span className={`badge ${v.status === 'approved' ? 'bg-green-100 text-green-700' : v.status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-700'}`}>{v.status}</span></div>)}</div>}</div></div></Shell>;
}
