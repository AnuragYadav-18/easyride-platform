import { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGlobalToast } from '../App';
import { LayoutDashboard, Car, Users, FileText, LogOut, Menu, Plus, AlertCircle, Check, X } from 'lucide-react';

const MENU = [
  { to: '/midadmin',          label: 'Dashboard', icon: LayoutDashboard },
  { to: '/midadmin/vehicles', label: 'My Vehicles', icon: Car },
  { to: '/midadmin/drivers',  label: 'My Drivers', icon: Users },
];

const safeGet = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeSet = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

function Sidebar({ open, setOpen }) {
  const { pathname } = useLocation();
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={()=>setOpen(false)}/>}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300 ${open?'translate-x-0':'-translate-x-full'} lg:translate-x-0`}>
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-bold text-lg">M</div>
            <div>
              <p className="font-heading font-bold text-sm">{currentUser?.name}</p>
              <p className="text-xs text-gray-400">{currentUser?.id}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {MENU.map(({to,label,icon:Icon})=>(
            <Link key={to} to={to} onClick={()=>setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${pathname===to?'bg-purple-600 text-white':'text-gray-300 hover:bg-gray-800 hover:text-white'}`}>
              <Icon size={16}/>{label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button onClick={()=>{logout();navigate('/login');}} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 w-full transition-colors">
            <LogOut size={16}/> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function Dashboard() {
  const { currentUser } = useAuth();
  const myVehicles = safeGet('er_vehicles').filter(v=>v.addedBy===currentUser?.id);
  const myDrivers  = safeGet('er_drivers').filter(d=>d.addedBy===currentUser?.id);
  const bookings   = safeGet('er_bookings');
  const myBookings = bookings.filter(b => myVehicles.some(v=>v.name===b.vehicle));

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-bold text-xl text-primary dark:text-white">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['My Vehicles', myVehicles.length, 'bg-blue-500'],
          ['Approved', myVehicles.filter(v=>v.status==='approved').length, 'bg-green-500'],
          ['Pending', myVehicles.filter(v=>v.status==='pending').length, 'bg-orange-500'],
          ['My Drivers', myDrivers.length, 'bg-purple-500'],
        ].map(([label,value,color])=>(
          <div key={label} className="card dark:bg-gray-800 dark:border-gray-700 p-4">
            <div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center mb-3`}>
              <Car size={16} className="text-white"/>
            </div>
            <p className="font-heading font-bold text-xl text-primary dark:text-white">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>
      <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
        <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">My Recent Vehicles</h2>
        {myVehicles.length===0 ? (
          <p className="text-secondary text-sm">No vehicles added yet. <Link to="/midadmin/vehicles" className="text-accent">Add one →</Link></p>
        ) : (
          <div className="space-y-3">
            {myVehicles.slice(0,5).map(v=>(
              <div key={v.id} className="flex items-center justify-between py-2 border-b border-border dark:border-gray-700 last:border-0">
                <div>
                  <p className="text-sm font-medium text-primary dark:text-white">{v.name}</p>
                  <p className="text-xs text-muted">{v.category} · {v.vehicleType}</p>
                </div>
                <span className={`badge ${v.status==='approved'?'bg-green-100 text-green-700':v.status==='rejected'?'bg-red-100 text-red-600':'bg-orange-100 text-orange-700'}`}>
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function VehiclesPanel() {
  const { currentUser } = useAuth();
  const toast = useGlobalToast();
  const [vehicles, setVehicles] = useState(()=>safeGet('er_vehicles').filter(v=>v.addedBy===currentUser?.id));
  const [showForm, setShowForm] = useState(false);
  const [vehicleType, setVehicleType] = useState('ride');
  const [form, setForm] = useState({ name:'', model:'', year:'', category:'Sedan', fuel:'Petrol', seats:'5', transmission:'Manual', regNumber:'', baseFare:'', perKm:'', pricePerDay:'', pricePerHour:'', features:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = () => setVehicles(safeGet('er_vehicles').filter(v=>v.addedBy===currentUser?.id));

  const handleSubmit = () => {
    if (!form.name||!form.category||!form.fuel||!form.regNumber) { setError('Please fill all required fields.'); return; }
    setLoading(true);
    window.setTimeout(()=>{
      const all = safeGet('er_vehicles');
      const newV = {
        id: 'VH-'+Date.now().toString(36).toUpperCase(),
        ...form,
        vehicleType,
        status: 'pending',
        addedBy: currentUser?.id,
        addedByName: currentUser?.name,
        available: false,
        createdAt: new Date().toISOString(),
        rating: 0, reviews: 0, badge: null,
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80',
      };
      if (!safeSet('er_vehicles', [newV,...all])) {
        setLoading(false);
        setError('Unable to save vehicle right now. Please try again.');
        return;
      }
      refresh(); setShowForm(false); setLoading(false);
      setForm({ name:'', model:'', year:'', category:'Sedan', fuel:'Petrol', seats:'5', transmission:'Manual', regNumber:'', baseFare:'', perKm:'', pricePerDay:'', pricePerHour:'', features:'' });
      toast('Vehicle submitted for approval!','success');
    }, 150);
  };

  const handleToggle = (id) => {
    const all = safeGet('er_vehicles');
    const updated = all.map(v=>v.id===id&&v.status==='approved'?{...v,available:!v.available}:v);
    if (!safeSet('er_vehicles', updated)) {
      toast('Unable to update vehicle availability.','error');
      return;
    }
    refresh(); toast('Availability updated.','success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading font-bold text-xl text-primary dark:text-white">My Vehicles</h1>
        <button onClick={()=>setShowForm(v=>!v)} className="btn-primary text-sm px-4 py-2"><Plus size={15}/> Add Vehicle</button>
      </div>

      {showForm && (
        <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
          <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">Add New Vehicle</h2>

          {/* Vehicle type */}
          <div className="flex gap-2 mb-4">
            {['ride','rental'].map(t=>(
              <button key={t} onClick={()=>setVehicleType(t)}
                className={`flex-1 py-2 text-sm font-semibold capitalize rounded-lg border transition-colors ${vehicleType===t?'bg-accent text-white border-accent':'border-border text-secondary'}`}>
                {t==='ride'?'🚖 Ride':'🔑 Rental'}
              </button>
            ))}
          </div>

          {error && <p className="text-xs text-red-500 mb-3 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {[
              ['Vehicle Name *','text','name','e.g. Hyundai Creta'],
              ['Model','text','model','e.g. 2023 SX'],
              ['Year','number','year','2023'],
              ['Registration No. *','text','regNumber','KA05 MX 1234'],
            ].map(([label,type,field,placeholder])=>(
              <div key={field}>
                <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">{label}</label>
                <input type={type} value={form[field]} onChange={e=>setForm(f=>({...f,[field]:e.target.value}))}
                  placeholder={placeholder} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Category *</label>
              <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                {vehicleType==='ride'
                  ? ['Mini','Sedan','SUV','Premium'].map(c=><option key={c}>{c}</option>)
                  : ['Sedan','SUV','MPV','MUV'].map(c=><option key={c}>{c}</option>)
                }
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Fuel Type *</label>
              <select value={form.fuel} onChange={e=>setForm(f=>({...f,fuel:e.target.value}))} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                {['Petrol','Diesel','CNG','Electric'].map(f=><option key={f}>{f}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Transmission</label>
              <select value={form.transmission} onChange={e=>setForm(f=>({...f,transmission:e.target.value}))} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                <option>Manual</option><option>Automatic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Seats</label>
              <select value={form.seats} onChange={e=>setForm(f=>({...f,seats:e.target.value}))} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm">
                {['4','5','6','7','8'].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>

            {vehicleType==='ride' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Base Fare (₹)</label>
                  <input type="number" value={form.baseFare} onChange={e=>setForm(f=>({...f,baseFare:e.target.value}))} placeholder="80" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
                </div>
                <div>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Per KM Rate (₹)</label>
                  <input type="number" value={form.perKm} onChange={e=>setForm(f=>({...f,perKm:e.target.value}))} placeholder="15" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Price Per Day (₹)</label>
                  <input type="number" value={form.pricePerDay} onChange={e=>setForm(f=>({...f,pricePerDay:e.target.value}))} placeholder="2200" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
                </div>
                <div>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Price Per Hour (₹)</label>
                  <input type="number" value={form.pricePerHour} onChange={e=>setForm(f=>({...f,pricePerHour:e.target.value}))} placeholder="300" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">Features (comma separated)</label>
              <input type="text" value={form.features} onChange={e=>setForm(f=>({...f,features:e.target.value}))} placeholder="AC, Sunroof, Reverse Camera" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
            <p className="text-xs text-blue-700 dark:text-blue-300">ℹ️ Vehicle will be submitted for Super Admin approval before going live.</p>
          </div>

          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary text-sm disabled:opacity-60">
              {loading?'Submitting…':'Submit for Approval'}
            </button>
          </div>
        </div>
      )}

      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {vehicles.length===0 ? (
          <div className="p-10 text-center text-secondary text-sm">No vehicles yet. Add one above.</div>
        ) : (
          <div className="divide-y divide-border dark:divide-gray-700">
            {vehicles.map(v=>(
              <div key={v.id} className="px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-primary dark:text-white">{v.name}</p>
                    <span className={`badge ${v.vehicleType==='ride'?'bg-blue-100 text-accent':'bg-purple-100 text-purple-700'}`}>{v.vehicleType}</span>
                    <span className={`badge ${v.status==='approved'?'bg-green-100 text-green-700':v.status==='rejected'?'bg-red-100 text-red-600':'bg-orange-100 text-orange-700'}`}>{v.status}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5">{v.category} · {v.fuel} · {v.seats} seats · {v.regNumber}</p>
                  {v.status==='rejected'&&v.rejectionReason&&(
                    <p className="text-xs text-red-500 mt-1">Rejected: {v.rejectionReason}</p>
                  )}
                </div>
                {v.status==='approved' && (
                  <label className="flex items-center gap-2 cursor-pointer shrink-0">
                    <span className="text-xs text-secondary dark:text-gray-400">Available</span>
                    <div onClick={()=>handleToggle(v.id)}
                      className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${v.available?'bg-green-500':'bg-gray-300'}`}>
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${v.available?'translate-x-5':'translate-x-0.5'}`}/>
                    </div>
                  </label>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DriversPanel() {
  const { currentUser } = useAuth();
  const toast = useGlobalToast();
  const [drivers, setDrivers] = useState(()=>safeGet('er_drivers').filter(d=>d.addedBy===currentUser?.id));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', license:'', rating:'4.5' });

  const refresh = () => setDrivers(safeGet('er_drivers').filter(d=>d.addedBy===currentUser?.id));

  const handleAdd = () => {
    if (!form.name||!form.phone||!form.license) { return; }
    const all = safeGet('er_drivers');
    const newD = { id:'DR-'+Date.now().toString(36).toUpperCase(), ...form, addedBy:currentUser?.id, available:true, createdAt:new Date().toISOString() };
    if (!safeSet('er_drivers', [newD,...all])) {
      toast('Unable to save driver right now.','error');
      return;
    }
    refresh(); setShowForm(false);
    setForm({ name:'', phone:'', license:'', rating:'4.5' });
    toast('Driver added!','success');
  };

  const handleToggle = (id) => {
    const all = safeGet('er_drivers');
    const updated = all.map(d=>d.id===id?{...d,available:!d.available}:d);
    if (!safeSet('er_drivers', updated)) {
      toast('Unable to update driver status.','error');
      return;
    }
    refresh(); toast('Driver status updated.','success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading font-bold text-xl text-primary dark:text-white">My Drivers</h1>
        <button onClick={()=>setShowForm(v=>!v)} className="btn-primary text-sm px-4 py-2"><Plus size={15}/> Add Driver</button>
      </div>

      {showForm && (
        <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
          <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">Add Driver</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {[
              ['Full Name *','text','name','Rajesh Kumar'],
              ['Phone *','tel','phone','9876543210'],
              ['License No. *','text','license','KA0120190012345'],
              ['Initial Rating','number','rating','4.5'],
            ].map(([label,type,field,placeholder])=>(
              <div key={field}>
                <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">{label}</label>
                <input type={type} value={form[field]} onChange={e=>setForm(f=>({...f,[field]:e.target.value}))} placeholder={placeholder} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleAdd} className="btn-primary text-sm">Add Driver</button>
          </div>
        </div>
      )}

      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {drivers.length===0 ? (
          <div className="p-10 text-center text-secondary text-sm">No drivers yet.</div>
        ) : (
          <div className="divide-y divide-border dark:divide-gray-700">
            {drivers.map(d=>(
              <div key={d.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-primary dark:text-white">{d.name}</p>
                  <p className="text-xs text-muted">{d.phone} · License: {d.license} · ⭐ {d.rating}</p>
                </div>
                <div onClick={()=>handleToggle(d.id)}
                  className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative shrink-0 ${d.available?'bg-green-500':'bg-gray-300'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${d.available?'translate-x-5':'translate-x-0.5'}`}/>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MidAdmin() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
      <div className="flex-1 lg:ml-64 flex flex-col">
        <header className="bg-white dark:bg-gray-900 border-b border-border dark:border-gray-700 px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button onClick={()=>setSidebarOpen(v=>!v)} className="lg:hidden p-2 text-secondary dark:text-gray-300">
            <Menu size={20}/>
          </button>
          <h2 className="font-heading font-semibold text-sm text-primary dark:text-white">EasyRide · Mid Admin Panel</h2>
          <div className="ml-auto"><span className="badge bg-purple-100 text-purple-700">Mid Admin</span></div>
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Routes>
            <Route index element={<Dashboard/>}/>
            <Route path="vehicles" element={<VehiclesPanel/>}/>
            <Route path="drivers"  element={<DriversPanel/>}/>
            <Route path="*"        element={<Dashboard/>}/>
          </Routes>
        </main>
      </div>
    </div>
  );
}
