import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Car, UserCheck, LogOut, Menu, RefreshCw, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../services/userApi';

const menu = [
  ['/superadmin', 'Dashboard', LayoutDashboard],
  ['/superadmin/admins', 'Mid Admins', UserCheck],
  ['/superadmin/users', 'Users', Users],
  ['/superadmin/vehicles', 'Vehicles', Car],
  ['/superadmin/drivers', 'Drivers', Users],
];

export default function SuperAdminUsersBackend() {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalPages: 0, totalElements: 0, size: 20 });

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await userApi.list({ page, size: pageInfo.size });
      setUsers(result.content || []);
      setPageInfo({
        totalPages: result.totalPages || 0,
        totalElements: result.totalElements || 0,
        size: result.size || pageInfo.size,
      });
    } catch (err) { setError(err.message || 'Unable to load users.'); }
    finally { setLoading(false); }
  }, [page, pageInfo.size]);

  useEffect(() => { load(); }, [load]);

  const toggleBlock = async (user) => {
    setBusyId(user.id); setError('');
    try {
      const updated = await userApi.setBlocked(user.id, !user.blocked);
      setUsers(items => items.map(item => item.id === updated.id ? updated : item));
      if (selected?.id === updated.id) setSelected(updated);
    } catch (err) { setError(err.message || 'Unable to update user status.'); }
    finally { setBusyId(null); }
  };

  const canGoPrevious = page > 0;
  const canGoNext = page + 1 < pageInfo.totalPages;

  return <>
    <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center font-bold text-lg">S</div><div><p className="font-heading font-bold text-sm">Super Admin</p><p className="text-xs text-gray-400">{currentUser?.email}</p></div></div></div>
      <nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${window.location.pathname === to ? 'bg-accent text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav>
      <div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div>
    </aside>
    <button className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button>
    <main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8"><div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="font-heading font-bold text-xl text-primary dark:text-white">Users</h1><p className="text-sm text-secondary">Manage regular EasyRide user accounts.</p></div><button onClick={load} disabled={loading} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button></div>
      {error && <div className="card p-4 text-sm text-red-500">{error}</div>}
      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {loading ? <div className="p-10 text-center text-secondary">Loading users…</div> : users.length === 0 ? <div className="p-10 text-center text-secondary">No registered users found.</div> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700"><th className="px-4 py-3 text-left">User</th><th className="px-4 py-3 text-left">Phone</th><th className="px-4 py-3 text-left">Location</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-border dark:divide-gray-700">{users.map(user => <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700"><td className="px-4 py-4"><button onClick={() => setSelected(user)} className="text-left"><p className="font-medium text-primary dark:text-white">{user.name}</p><p className="text-xs text-muted">{user.email}</p></button></td><td className="px-4 py-4 text-secondary">{user.phone}</td><td className="px-4 py-4 text-secondary">{[user.city, user.state].filter(Boolean).join(', ') || '—'}</td><td className="px-4 py-4"><span className={`badge ${user.blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{user.blocked ? 'Blocked' : 'Active'}</span></td><td className="px-4 py-4 text-right"><button disabled={busyId === user.id} onClick={() => toggleBlock(user)} className={`text-sm font-medium disabled:opacity-50 ${user.blocked ? 'text-green-600' : 'text-red-600'}`}>{busyId === user.id ? 'Updating…' : user.blocked ? 'Unblock' : 'Block'}</button></td></tr>)}</tbody></table></div>}
      </div>
      {!loading && pageInfo.totalPages > 0 && <div className="flex items-center justify-between gap-4"><p className="text-sm text-secondary">Page {page + 1} of {pageInfo.totalPages} · {pageInfo.totalElements} users</p><div className="flex gap-2"><button onClick={() => setPage(value => value - 1)} disabled={!canGoPrevious || loading} className="btn-secondary text-sm disabled:opacity-50"><ChevronLeft size={15} /> Previous</button><button onClick={() => setPage(value => value + 1)} disabled={!canGoNext || loading} className="btn-secondary text-sm disabled:opacity-50">Next <ChevronRight size={15} /></button></div></div>}
      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}><div className="card dark:bg-gray-800 w-full max-w-md p-6" onClick={event => event.stopPropagation()}><div className="flex items-center gap-3 mb-5"><div className="w-11 h-11 rounded-full bg-accent/10 flex items-center justify-center"><ShieldCheck size={21} className="text-accent" /></div><div><h2 className="font-heading font-semibold text-lg text-primary dark:text-white">User details</h2><p className="text-xs text-muted">Account #{selected.id}</p></div></div><div className="space-y-3 text-sm"><p><span className="text-muted">Name:</span> {selected.name}</p><p><span className="text-muted">Email:</span> {selected.email}</p><p><span className="text-muted">Phone:</span> {selected.phone}</p><p><span className="text-muted">Location:</span> {[selected.city, selected.state, selected.district].filter(Boolean).join(', ') || '—'}</p><p><span className="text-muted">Created:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString('en-IN') : '—'}</p></div><button onClick={() => setSelected(null)} className="btn-secondary text-sm mt-6 w-full">Close</button></div></div>}
    </div></main>
  </>;
}
