import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Check, Edit, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { vehicleApi } from '../services/vehicleApi';

const emptyForm = {
  name: '', model: '', year: '', category: 'Sedan', fuel: 'Petrol', seats: '5',
  transmission: 'Manual', regNumber: '', baseFare: '', perKm: '', pricePerDay: '', pricePerHour: '', features: '',
};

function Shell({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;
  const menu = [
    ['/midadmin', 'Dashboard', LayoutDashboard],
    ['/midadmin/vehicles', 'My Vehicles', Car],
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

function Form({ value, setValue, vehicleType, setVehicleType, onSubmit, onCancel, saving, title }) {
  const categories = vehicleType === 'ride' ? ['Mini', 'Sedan', 'SUV', 'Premium'] : ['Sedan', 'SUV', 'MPV', 'MUV'];
  const set = (field, next) => setValue((current) => ({ ...current, [field]: next }));
  return <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
    <div className="flex items-center justify-between mb-4"><h2 className="font-heading font-semibold text-base text-primary dark:text-white">{title}</h2><button onClick={onCancel} className="text-secondary"><X size={18} /></button></div>
    <div className="flex gap-2 mb-4">{['ride', 'rental'].map((type) => <button key={type} type="button" onClick={() => setVehicleType(type)} className={`flex-1 py-2 text-sm font-semibold capitalize rounded-lg border ${vehicleType === type ? 'bg-accent text-white border-accent' : 'border-border text-secondary'}`}>{type === 'ride' ? '🚖 Ride' : '🔑 Rental'}</button>)}</div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      {[['Vehicle Name *', 'name', 'e.g. Hyundai Creta'], ['Model', 'model', 'e.g. 2023 SX'], ['Year', 'year', '2023'], ['Registration No. *', 'regNumber', 'KA05MX1234']].map(([label, field, placeholder]) => <label key={field} className="text-xs font-medium text-secondary dark:text-gray-400">{label}<input value={value[field]} onChange={(e) => set(field, e.target.value)} placeholder={placeholder} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label>)}
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Category *<select value={value.category} onChange={(e) => set('category', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Fuel Type *<select value={value.fuel} onChange={(e) => set('fuel', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1">{['Petrol', 'Diesel', 'CNG', 'Electric'].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Transmission<select value={value.transmission} onChange={(e) => set('transmission', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1"><option>Manual</option><option>Automatic</option></select></label>
      <label className="text-xs font-medium text-secondary dark:text-gray-400">Seats<select value={value.seats} onChange={(e) => set('seats', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1">{['4', '5', '6', '7', '8'].map((item) => <option key={item}>{item}</option>)}</select></label>
      {vehicleType === 'ride' ? <><label className="text-xs font-medium text-secondary dark:text-gray-400">Base Fare (₹)<input type="number" value={value.baseFare} onChange={(e) => set('baseFare', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label><label className="text-xs font-medium text-secondary dark:text-gray-400">Per KM Rate (₹)<input type="number" value={value.perKm} onChange={(e) => set('perKm', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label></> : <><label className="text-xs font-medium text-secondary dark:text-gray-400">Price Per Day (₹)<input type="number" value={value.pricePerDay} onChange={(e) => set('pricePerDay', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label><label className="text-xs font-medium text-secondary dark:text-gray-400">Price Per Hour (₹)<input type="number" value={value.pricePerHour} onChange={(e) => set('pricePerHour', e.target.value)} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label></>}
      <label className="sm:col-span-2 text-xs font-medium text-secondary dark:text-gray-400">Features (comma separated)<input value={value.features} onChange={(e) => set('features', e.target.value)} placeholder="AC, Sunroof, Reverse Camera" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm mt-1" /></label>
    </div>
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4 text-xs text-blue-700 dark:text-blue-300">ℹ️ New vehicles are submitted as pending and require Super Admin approval.</div>
    <div className="flex gap-3"><button onClick={onCancel} className="btn-secondary text-sm">Cancel</button><button onClick={onSubmit} disabled={saving} className="btn-primary text-sm disabled:opacity-60">{saving ? 'Saving…' : 'Save Vehicle'}</button></div>
  </div>;
}

export default function MidAdminVehiclesBackend() {
  const { currentUser } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [vehicleType, setVehicleType] = useState('ride');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setVehicles(await vehicleApi.list(false)); }
    catch (err) { setError(err.message || 'Unable to load vehicles.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    if (!form.name?.trim() || !form.regNumber?.trim() || !form.year) { setError('Please fill vehicle name, year and registration number.'); return; }
    setSaving(true); setError('');
    try {
      if (editing) await vehicleApi.update(editing.id, { ...form, vehicleType: editing.vehicleType });
      else await vehicleApi.create({ ...form, vehicleType });
      setEditing(null); setForm(emptyForm); await load();
    } catch (err) { setError(err.message || 'Unable to save vehicle.'); }
    finally { setSaving(false); }
  };

  const edit = (vehicle) => {
    setEditing(vehicle);
    setVehicleType(vehicle.vehicleType);
    setForm({ name: vehicle.name || '', model: vehicle.model || '', year: vehicle.year || '', category: vehicle.category || 'Sedan', fuel: vehicle.fuel || 'Petrol', seats: vehicle.seats || '5', transmission: vehicle.transmission || 'Manual', regNumber: vehicle.regNumber || '', baseFare: vehicle.baseFare ?? '', perKm: vehicle.perKm ?? '', pricePerDay: vehicle.pricePerDay ?? '', pricePerHour: vehicle.pricePerHour ?? '', features: vehicle.features || '' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try { await vehicleApi.remove(id); await load(); }
    catch (err) { setError(err.message || 'Unable to delete vehicle.'); }
  };

  const toggle = async (vehicle) => {
    try { await vehicleApi.setAvailability(vehicle.id, !vehicle.available); await load(); }
    catch (err) { setError(err.message || 'Unable to update availability.'); }
  };

  return <Shell><div className="max-w-6xl mx-auto space-y-5">
    <div className="flex items-center justify-between gap-3"><div><h1 className="font-heading font-bold text-xl text-primary dark:text-white">My Vehicles</h1><p className="text-sm text-secondary">Manage vehicles owned by {currentUser?.name}.</p></div><div className="flex gap-2"><button onClick={load} className="btn-secondary text-sm"><RefreshCw size={15} /> Refresh</button>{!editing && <button onClick={() => { setForm(emptyForm); setVehicleType('ride'); setError(''); setEditing({ new: true }); }} className="btn-primary text-sm"><Plus size={15} /> Add Vehicle</button>}</div></div>
    {error && <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"><X size={16} />{error}</div>}
    {editing && <Form value={form} setValue={setForm} vehicleType={vehicleType} setVehicleType={setVehicleType} onSubmit={submit} onCancel={() => { setEditing(null); setForm(emptyForm); setError(''); }} saving={saving} title={editing.new ? 'Add New Vehicle' : 'Edit Vehicle'} />}
    <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
      {loading ? <div className="p-10 text-center text-secondary">Loading vehicles…</div> : vehicles.length === 0 ? <div className="p-10 text-center text-secondary text-sm">No vehicles yet. Add one above.</div> : <div className="divide-y divide-border dark:divide-gray-700">{vehicles.map((vehicle) => <div key={vehicle.id} className="px-5 py-4 flex items-center justify-between gap-4 flex-wrap"><div className="flex items-center gap-4 min-w-0"><div className="w-11 h-11 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><Car size={20} className="text-blue-600" /></div><div className="min-w-0"><p className="font-medium text-primary dark:text-white truncate">{vehicle.name} · {vehicle.model}</p><p className="text-xs text-muted">{vehicle.category} · {vehicle.registrationNumber || vehicle.regNumber} · {vehicle.vehicleType}</p></div></div><div className="flex items-center gap-2"><span className={`badge ${vehicle.status === 'approved' ? 'bg-green-100 text-green-700' : vehicle.status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-700'}`}>{vehicle.status}</span><button disabled={vehicle.status !== 'approved'} onClick={() => toggle(vehicle)} className={`px-2.5 py-1.5 rounded-lg text-xs ${vehicle.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'} disabled:opacity-50`}>{vehicle.available ? 'Available' : 'Unavailable'}</button><button onClick={() => edit(vehicle)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" title="Edit"><Edit size={15} /></button><button onClick={() => remove(vehicle.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete"><Trash2 size={15} /></button></div></div>)}</div>}
    </div>
  </div></Shell>;
}
