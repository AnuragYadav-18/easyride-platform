import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { driverApi } from '../services/driverApi';

const emptyForm = { name: '', phone: '', licenseNumber: '' };

function Shell({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;
  const menu = [
    ['/midadmin', 'Dashboard', LayoutDashboard],
    ['/midadmin/vehicles', 'My Vehicles', Users],
    ['/midadmin/drivers', 'My Drivers', Users],
  ];
  return <>
    {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="p-5 border-b border-gray-700"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-lg">M</div><div><p className="font-heading font-bold text-sm">{currentUser?.name}</p><p className="text-xs text-gray-400">{currentUser?.id}</p></div></div></div>
      <nav className="flex-1 p-4 space-y-1">{menu.map(([to, label, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${path === to ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}><Icon size={16} />{label}</Link>)}</nav>
      <div className="p-4 border-t border-gray-700"><button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full"><LogOut size={16} /> Logout</button></div>
    </aside>
    <button className="lg:hidden fixed top-4 left-4 z-20 p-2 rounded-lg bg-gray-900 text-white" onClick={() => setOpen(true)}><Menu size={20} /></button>
    <main className="lg:ml-64 min-h-screen page-bg p-5 sm:p-8">{children}</main>
  </>;
}

function Form({ value, setValue, onSubmit, onCancel, saving, title }) {
  const set = (field, next) => setValue((current) => ({ ...current, [field]: next }));
  return <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
    <div className="flex items-center justify-between mb-4"><h2 className="font-heading font-semibold text-base text-primary dark:text-white">{title}</h2><button onClick={onCancel} className="text-secondary"><X size={18} /></button></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Driver Name *<input value={value.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Rahul Sharma" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label>
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Phone *<input value={value.phone} onChange={(e) => set('phone', e.target.value)} placeholder="10-digit phone" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label>
      <label className="sm:col-span-2 text-xs font-medium text-secondary dark:text-gray-400">License Number *<input value={value.licenseNumber} onChange={(e) => set('licenseNumber', e.target.value)} placeholder="Driving license number" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label>
    </div>
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4 text-xs text-blue-700 dark:text-blue-300">ℹ️ Ownership and driver rating are controlled by the backend and cannot be set from this form.</div>
    <div className="flex gap-3"><button onClick={onCancel} className="btn-secondary text-sm">Cancel</button><button onClick={onSubmit} disabled={saving} className="btn-primary text-sm disabled:opacity-60">{saving ? 'Saving…' : 'Save Driver'}</button></div>
  </div>;
}

export default function MidAdminDriversBackend() {
  const { currentUser } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setDrivers(await driverApi.list(false)); }
    catch (err) { setError(err.message || 'Unable to load drivers.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    if (!form.name?.trim() || !form.phone?.trim() || !form.licenseNumber?.trim()) { setError('Please fill driver name, phone and license number.'); return; }
    setSaving(true); setError('');
    try {
      if (editing?.id) await driverApi.update(editing.id, form);
      else await driverApi.create(form);
      setEditing(null); setForm(emptyForm); await load();
    } catch (err) { setError(err.message || 'Unable to save driver.'); }
    finally { setSaving(false); }
  };

  const edit = (driver) => { setEditing(driver); setForm({ name: driver.name || '', phone: driver.phone || '', licenseNumber: driver.licenseNumber || driver.license || '' }); };

  const remove = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    try { await driverApi.remove(id); await load(); }
    catch (err) { setError(err.message || 'Unable to delete driver.'); }
  };

  const toggle = async (driver) => {
    try { await driverApi.setAvailability(driver.id, !driver.available); await load(); }
    catch (err) { setError(err.message || 'Unable to update availability.'); }
  };

  return <Shell><div className="max-w-6xl mx-auto space-y-5">
    <div className="flex items-center justify-between gap-3"><div><h1 className="font-heading font-bold text-xl text-primary dark:text-white">My Drivers</h1><p className="text-sm text-secondary">Manage drivers owned by {currentUser?.name}.</p></div><div className="flex gap-2"><button onClick={load} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button>{!editing && <button onClick={() => { setForm(emptyForm); setError(''); setEditing({ new: true }); }} className="btn-primary text-sm"><Plus size={15} /> Add Driver</button>}</div></div>
    {error && <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"><X size={16} />{error}</div>}
    {editing && <Form value={form} setValue={setForm} onSubmit={submit} onCancel={() => { setEditing(null); setForm(emptyForm); setError(''); }} saving={saving} title={editing.new ? 'Add New Driver' : 'Edit Driver'} />}
    <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
      {loading ? <div className="p-10 text-center text-secondary">Loading drivers…</div> : drivers.length === 0 ? <div className="p-10 text-center text-secondary text-sm">No drivers yet. Add one above.</div> : <div className="divide-y divide-border dark:divide-gray-700">{drivers.map((driver) => <div key={driver.id} className="px-5 py-4 flex items-center justify-between gap-4 flex-wrap"><div className="flex items-center gap-4 min-w-0"><div className="w-11 h-11 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><Users size={20} className="text-blue-600" /></div><div className="min-w-0"><p className="font-medium text-primary dark:text-white truncate">{driver.name}</p><p className="text-xs text-muted">{driver.phone} · {driver.licenseNumber || driver.license}</p></div></div><div className="flex items-center gap-2"><span className="badge bg-slate-100 text-slate-700">Rating {Number(driver.rating ?? 0).toFixed(1)}</span><button onClick={() => toggle(driver)} className={`px-2.5 py-1.5 rounded-lg text-xs ${driver.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{driver.available ? 'Available' : 'Unavailable'}</button><button onClick={() => edit(driver)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" title="Edit"><Edit size={15} /></button><button onClick={() => remove(driver.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete"><Trash2 size={15} /></button></div></div>)}</div>}
    </div>
  </div></Shell>;
}
