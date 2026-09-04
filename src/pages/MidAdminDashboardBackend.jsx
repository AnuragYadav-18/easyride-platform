import { useCallback, useEffect, useState } from 'react';
import { Car, LayoutDashboard, LogOut, Menu, Users, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../services/dashboardApi';

function Shell({ children }) {
  const { logout, currentUser } = useAuth(); const navigate = useNavigate(); const [open, setOpen] = useState(false); const path = window.location.pathname;
  const menu = [['/midadmin', 'Dashboard', LayoutDashboard], ['/midadmin/vehicles', 'My Vehicles', Car], ['/midadmin/drivers', 'My Drivers', Users]];
  return <><aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}><div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-lg">M</div><div><p className="font-heading font-bold text-sm">{currentUser?.name}</p><p className="text-xs text-gray-400">{currentUser?.id}</p></div></div></div><nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${path === to ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav><div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div></aside><button className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button><main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8">{children}</main></>;
}

const value = (data, key) => data?.[key] ?? 0;

export default function MidAdminDashboardBackend() {
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setData(await dashboardApi.midAdmin()); } catch (err) { setError(err.message || 'Unable to load dashboard.'); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const statuses = data?.vehicleStatusCounts || {};
  const stats = [['My Vehicles', value(data, 'vehicleCount'), 'bg-blue-500'], ['Approved', value(statuses, 'approved'), 'bg-green-500'], ['Pending', value(statuses, 'pending'), 'bg-orange-500'], ['My Drivers', value(data, 'driverCount'), 'bg-purple-500']];
  return <Shell><div className="max-w-6xl mx-auto space-y-6"><div className="flex items-center justify-between"><div><h1 className="font-heading font-bold text-xl text-primary dark:text-white">Dashboard</h1><p className="text-sm text-secondary">Live totals from the backend.</p></div><button onClick={load} disabled={loading} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button></div>{error && <p className="text-sm text-red-500">{error}</p>}{loading && !data ? <div className="card p-10 text-center text-secondary">Loading dashboard…</div> : <><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([label, amount, color]) => <div key={label} className="card dark:bg-gray-800 dark:border-gray-700 p-4"><div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center mb-3`}><Car size={16} className="text-white" /></div><p className="font-heading font-bold text-xl text-primary dark:text-white">{amount}</p><p className="text-xs text-muted">{label}</p></div>)}</div><div className="card dark:bg-gray-800 dark:border-gray-700 p-5"><h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">Vehicle Status</h2><div className="grid grid-cols-3 gap-3">{['approved', 'pending', 'rejected'].map(status => <div key={status} className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-4"><p className="text-xs text-muted capitalize">{status}</p><p className="font-heading font-bold text-lg text-primary dark:text-white">{value(statuses, status)}</p></div>)}</div></div></>}</div></Shell>;
}
