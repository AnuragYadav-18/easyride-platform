import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useGlobalToast } from '../App';
import {
  LayoutDashboard, Users, Car, BookOpen, DollarSign,
  Tag, Bell, FileText, Settings, LogOut, Menu, X,
  TrendingUp, UserCheck, AlertCircle, Download, Search,
  Plus, Edit, Trash2, Check, Eye, EyeOff, ChevronDown
} from 'lucide-react';

// ── Sidebar ──────────────────────────────────────────────────────────────────
const MENU = [
  { to: '/superadmin',           label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/superadmin/admins',    label: 'Mid Admins',   icon: UserCheck },
  { to: '/superadmin/users',     label: 'Users',        icon: Users },
  { to: '/superadmin/vehicles',  label: 'Vehicles',     icon: Car },
  { to: '/superadmin/bookings',  label: 'Bookings',     icon: BookOpen },
  { to: '/superadmin/promos',    label: 'Promo Codes',  icon: Tag },
  { to: '/superadmin/reports',   label: 'Reports',      icon: DollarSign },
  { to: '/superadmin/enquiries', label: 'Enquiries',    icon: FileText },
  { to: '/superadmin/settings',  label: 'Settings',     icon: Settings },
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
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={()=>setOpen(false)}/>}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40 flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center font-bold text-lg">S</div>
            <div>
              <p className="font-heading font-bold text-sm">Super Admin</p>
              <p className="text-xs text-gray-400">{currentUser?.email}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {MENU.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={()=>setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === to ? 'bg-accent text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}>
              <Icon size={16}/>{label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 w-full transition-colors">
            <LogOut size={16}/> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard() {
  const { stats, bookings, rideHistory } = useApp();
  const users = safeGet('er_users');
  const midAdmins = safeGet('er_mid_admins');
  const vehicles = safeGet('er_vehicles');
  const pendingVehicles = vehicles.filter(v => v.status === 'pending');

  const STATS = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Mid Admins', value: midAdmins.length, icon: UserCheck, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: BookOpen, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Vehicles', value: vehicles.length, icon: Car, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'Pending Approvals', value: pendingVehicles.length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
  ];

  // Revenue chart data
  const all = [...bookings, ...rideHistory];
  const byDay = {};
  all.forEach(b => {
    const day = new Date(b.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
    byDay[day] = (byDay[day]||0) + (b.total||b.fare||0);
  });
  const days = Object.entries(byDay).slice(-7);
  const maxRev = Math.max(...days.map(d=>d[1]), 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-2xl text-primary dark:text-white">Dashboard</h1>
          <p className="text-secondary text-sm">EasyRide · Super Admin · Live</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge bg-green-100 text-green-700 px-3 py-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/>Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card dark:bg-gray-800 dark:border-gray-700 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${bg}`}>
              <Icon size={22} className={color}/>
            </div>
            <div>
              <p className="font-heading font-bold text-2xl text-primary dark:text-white mb-0.5">{value}</p>
              <p className="text-sm font-medium text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="card dark:bg-gray-800 dark:border-gray-700 p-6">
        <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-5">Revenue — Last 7 Days</h2>
        {days.length === 0 ? (
          <p className="text-secondary text-sm">No revenue data yet.</p>
        ) : (
          <div className="flex items-end gap-3 h-40">
            {days.map(([day, rev]) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-semibold text-accent">₹{(rev/1000).toFixed(1)}k</span>
                <div className="w-full bg-accent/20 rounded-t-md" style={{ height: `${Math.max((rev/maxRev)*100,4)}%` }}>
                  <div className="w-full h-full bg-accent rounded-t-md"/>
                </div>
                <span className="text-xs text-muted text-center">{day}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent bookings */}
      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        <div className="px-5 py-4 border-b border-border dark:border-gray-700">
          <h2 className="font-heading font-semibold text-base text-primary dark:text-white">Recent Bookings</h2>
        </div>
        {stats.totalBookings === 0 ? (
          <div className="p-8 text-center text-secondary text-sm">No bookings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                {['ID','Type','Amount','Status','Date'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border dark:divide-gray-700">
                {[...bookings.map(b=>({...b,type:'Rental'})),...rideHistory.map(r=>({...r,type:'Ride'}))]
                  .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,10)
                  .map(b=>(
                  <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-accent">{b.id}</td>
                    <td className="px-4 py-3"><span className={`badge ${b.type==='Ride'?'bg-blue-100 text-accent':'bg-purple-100 text-purple-700'}`}>{b.type}</span></td>
                    <td className="px-4 py-3 text-xs font-semibold text-primary dark:text-white">₹{(b.total||b.fare||0).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><span className={`badge ${b.status==='Cancelled'?'bg-red-100 text-red-600':b.status==='Completed'?'bg-green-100 text-green-700':'bg-blue-100 text-accent'}`}>{b.status||'Confirmed'}</span></td>
                    <td className="px-4 py-3 text-xs text-muted">{new Date(b.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Mid Admin Management ──────────────────────────────────────────────────────
function MidAdmins() {
  const { createMidAdmin } = useAuth();
  const toast = useGlobalToast();
  const [admins, setAdmins] = useState(() => safeGet('er_mid_admins'));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', assignedCity:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = () => setAdmins(safeGet('er_mid_admins'));

  const handleCreate = async () => {
    if (!form.name||!form.email||!form.phone||!form.password) { setError('All fields required.'); return; }
    setLoading(true); setError('');
    try {
      await createMidAdmin(form);
      refresh(); setShowForm(false);
      setForm({ name:'', email:'', phone:'', password:'', assignedCity:'' });
      toast('Mid Admin created successfully!', 'success');
    } catch(err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleBlock = (id) => {
    const list = safeGet('er_mid_admins');
    const updated = list.map(m => m.id===id ? {...m, blocked:!m.blocked} : m);
    if (!safeSet('er_mid_admins', updated)) {
      toast('Unable to update admin status.','error');
      return;
    }
    refresh();
    toast('Status updated.', 'success');
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this Mid Admin? Their vehicles will be transferred to Super Admin.')) return;
    const list = safeGet('er_mid_admins');
    const vehicles = safeGet('er_vehicles');
    const drivers = safeGet('er_drivers');
    const vehiclesUpdated = vehicles.map(v => v.addedBy === id ? { ...v, addedBy: 'SA001', addedByName: 'Super Admin' } : v);
    const driversUpdated = drivers.map(d => d.addedBy === id ? { ...d, addedBy: 'SA001' } : d);
    const adminsUpdated = list.filter(m=>m.id!==id);

    if (!safeSet('er_vehicles', vehiclesUpdated) || !safeSet('er_drivers', driversUpdated) || !safeSet('er_mid_admins', adminsUpdated)) {
      toast('Unable to delete this admin right now.','error');
      return;
    }
    refresh(); toast('Mid Admin deleted.', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading font-bold text-xl text-primary dark:text-white">Mid Admins</h1>
        <button onClick={()=>setShowForm(v=>!v)} className="btn-primary text-sm px-4 py-2">
          <Plus size={15}/> Create Mid Admin
        </button>
      </div>

      {showForm && (
        <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
          <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">New Mid Admin</h2>
          {error && <p className="text-xs text-red-500 mb-3 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {[
              ['Full Name','text','name','Suresh Kumar'],
              ['Email','email','email','suresh@easyride.in'],
              ['Phone','tel','phone','9876500001'],
              ['Password','password','password','Min 8 chars'],
              ['Assigned City','text','assignedCity','Bhopal'],
            ].map(([label,type,field,placeholder])=>(
              <div key={field}>
                <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">{label}</label>
                <input type={type} value={form[field]} onChange={e=>setForm(f=>({...f,[field]:e.target.value}))}
                  placeholder={placeholder} className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"/>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleCreate} disabled={loading} className="btn-primary text-sm disabled:opacity-60">
              {loading?'Creating…':'Create Mid Admin'}
            </button>
          </div>
        </div>
      )}

      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {admins.length === 0 ? (
          <div className="p-10 text-center text-secondary text-sm">No mid admins yet. Create one above.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                {['ID','Name','Email','Phone','City','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border dark:divide-gray-700">
                {admins.map(m=>(
                  <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-accent">{m.id}</td>
                    <td className="px-4 py-3 text-sm font-medium text-primary dark:text-white">{m.name}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{m.email}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{m.phone}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{m.assignedCity||'—'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${m.blocked?'bg-red-100 text-red-600':'bg-green-100 text-green-700'}`}>
                        {m.blocked?'Blocked':'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={()=>handleBlock(m.id)}
                          className={`text-xs px-2 py-1 rounded border transition-colors ${m.blocked?'border-green-300 text-green-600 hover:bg-green-50':'border-orange-300 text-orange-600 hover:bg-orange-50'}`}>
                          {m.blocked?'Unblock':'Block'}
                        </button>
                        <button onClick={()=>handleDelete(m.id)}
                          className="text-xs px-2 py-1 rounded border border-red-300 text-red-500 hover:bg-red-50 transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Users Management ──────────────────────────────────────────────────────────
function UsersPanel() {
  const [users, setUsers] = useState(() => safeGet('er_users'));
  const [search, setSearch] = useState('');
  const toast = useGlobalToast();

  const refresh = () => setUsers(safeGet('er_users'));

  const handleBlock = (id) => {
    const list = safeGet('er_users');
    const updated = list.map(u => u.id===id ? {...u,blocked:!u.blocked} : u);
    if (!safeSet('er_users', updated)) {
      toast('Unable to update user status.','error');
      return;
    }
    refresh(); toast('User status updated.','success');
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this user account? This cannot be undone.')) return;
    const list = safeGet('er_users');
    if (!safeSet('er_users', list.filter(u=>u.id!==id))) {
      toast('Unable to delete this user right now.','error');
      return;
    }
    refresh(); toast('User deleted.','success');
  };

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  return (
    <div className="space-y-5">
      <h1 className="font-heading font-bold text-xl text-primary dark:text-white">Users</h1>
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search by name, email or phone…"
          className="input-field pl-8 dark:bg-gray-800 dark:border-gray-700 dark:text-white"/>
      </div>
      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-secondary text-sm">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                {['Name','Email','Phone','Location','Joined','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border dark:divide-gray-700">
                {filtered.map(u=>(
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-primary dark:text-white">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{u.email}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{u.phone}</td>
                    <td className="px-4 py-3 text-xs text-secondary">{u.city}, {u.state}</td>
                    <td className="px-4 py-3 text-xs text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.blocked?'bg-red-100 text-red-600':'bg-green-100 text-green-700'}`}>
                        {u.blocked?'Blocked':'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={()=>handleBlock(u.id)}
                          className={`text-xs px-2 py-1 rounded border transition-colors ${u.blocked?'border-green-300 text-green-600 hover:bg-green-50':'border-orange-300 text-orange-600 hover:bg-orange-50'}`}>
                          {u.blocked?'Unblock':'Block'}
                        </button>
                        <button onClick={()=>handleDelete(u.id)}
                          className="text-xs px-2 py-1 rounded border border-red-300 text-red-500 hover:bg-red-50 transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Vehicles Panel ────────────────────────────────────────────────────────────
function VehiclesPanel() {
  const [vehicles, setVehicles] = useState(() => safeGet('er_vehicles'));
  const toast = useGlobalToast();
  const refresh = () => setVehicles(safeGet('er_vehicles'));

  const handleApprove = (id) => {
    const list = safeGet('er_vehicles');
    const updated = list.map(v => v.id===id ? {...v,status:'approved'} : v);
    if (!safeSet('er_vehicles', updated)) {
      toast('Unable to approve this vehicle right now.','error');
      return;
    }
    refresh(); toast('Vehicle approved!','success');
  };

  const handleReject = (id) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    const list = safeGet('er_vehicles');
    const updated = list.map(v => v.id===id ? {...v,status:'rejected',rejectionReason:reason} : v);
    if (!safeSet('er_vehicles', updated)) {
      toast('Unable to reject this vehicle right now.','error');
      return;
    }
    refresh(); toast('Vehicle rejected.','info');
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this vehicle?')) return;
    const list = safeGet('er_vehicles');
    if (!safeSet('er_vehicles', list.filter(v=>v.id!==id))) {
      toast('Unable to delete this vehicle right now.','error');
      return;
    }
    refresh(); toast('Vehicle deleted.','success');
  };

  const pending = vehicles.filter(v=>v.status==='pending');
  const approved = vehicles.filter(v=>v.status==='approved');

  return (
    <div className="space-y-5">
      <h1 className="font-heading font-bold text-xl text-primary dark:text-white">Vehicles</h1>

      {pending.length > 0 && (
        <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
          <div className="px-5 py-3 bg-orange-50 dark:bg-orange-900/20 border-b border-orange-200 dark:border-orange-800">
            <h2 className="font-semibold text-sm text-orange-700 dark:text-orange-400">⏳ Pending Approval ({pending.length})</h2>
          </div>
          <div className="divide-y divide-border dark:divide-gray-700">
            {pending.map(v=>(
              <div key={v.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-primary dark:text-white">{v.name}</p>
                  <p className="text-xs text-secondary">{v.category} · {v.fuel} · Added by {v.addedBy}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={()=>handleApprove(v.id)} className="text-xs px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">✅ Approve</button>
                  <button onClick={()=>handleReject(v.id)} className="text-xs px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">❌ Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        <div className="px-5 py-3 border-b border-border dark:border-gray-700">
          <h2 className="font-semibold text-sm text-primary dark:text-white">All Vehicles ({vehicles.length})</h2>
        </div>
        {vehicles.length === 0 ? (
          <div className="p-10 text-center text-secondary text-sm">No vehicles added yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                {['Name','Type','Category','Price','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border dark:divide-gray-700">
                {vehicles.map(v=>(
                  <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-primary dark:text-white">{v.name}</td>
                    <td className="px-4 py-3"><span className={`badge ${v.vehicleType==='ride'?'bg-blue-100 text-accent':'bg-purple-100 text-purple-700'}`}>{v.vehicleType}</span></td>
                    <td className="px-4 py-3 text-xs text-secondary">{v.category}</td>
                    <td className="px-4 py-3 text-xs text-secondary">₹{v.pricePerDay||v.baseFare||0}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${v.status==='approved'?'bg-green-100 text-green-700':v.status==='rejected'?'bg-red-100 text-red-600':'bg-orange-100 text-orange-700'}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={()=>handleDelete(v.id)} className="text-red-400 hover:text-red-600 transition-colors"><Trash2 size={14}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Bookings Panel ────────────────────────────────────────────────────────────
function BookingsPanel() {
  const { bookings, rideHistory, cancelBooking, updateBookingStatus } = useApp();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const toast = useGlobalToast();

  const inRange = (d) => {
    const date = new Date(d), now = new Date();
    if (dateFilter==='today') return date.toDateString()===now.toDateString();
    if (dateFilter==='week') { const w=new Date(now); w.setDate(now.getDate()-7); return date>=w; }
    if (dateFilter==='month') { const m=new Date(now); m.setMonth(now.getMonth()-1); return date>=m; }
    return true;
  };

  const all = [
    ...bookings.map(b=>({...b,type:'Rental'})),
    ...rideHistory.map(r=>({...r,type:'Ride'}))
  ].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))
   .filter(b=>filter==='All'||b.type===filter)
   .filter(b=>inRange(b.createdAt))
   .filter(b=>!search||(b.id+b.customerName+b.vehicle+b.category).toLowerCase().includes(search.toLowerCase()));

  const exportCSV = () => {
    const headers = ['ID','Type','Vehicle','From','To','Customer','Amount','Status','Date'];
    const rows = all.map(b=>[b.id,b.type,b.vehicle||b.category||'',b.from||b.pickupLocation||'',b.to||b.dropLocation||'',b.customerName||'',b.total||b.fare||0,b.status||'Confirmed',new Date(b.createdAt).toLocaleDateString('en-IN')]);
    const csv = [headers,...rows].map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`bookings-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast('CSV downloaded!','success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading font-bold text-xl text-primary dark:text-white">All Bookings</h1>
        <button onClick={exportCSV} className="btn-secondary text-xs px-3 py-2"><Download size={13}/> CSV</button>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…" className="input-field pl-8 dark:bg-gray-800 dark:border-gray-700 dark:text-white text-sm"/>
        </div>
        <div className="flex gap-2">
          {['All','Ride','Rental'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} className={`text-xs px-3 py-2 rounded-lg border transition-colors ${filter===f?'border-accent bg-blue-50 text-accent':'border-border text-secondary'}`}>{f}</button>
          ))}
        </div>
        <div className="flex gap-2">
          {[['all','All'],['today','Today'],['week','Week'],['month','Month']].map(([v,l])=>(
            <button key={v} onClick={()=>setDateFilter(v)} className={`text-xs px-3 py-2 rounded-lg border transition-colors ${dateFilter===v?'border-accent bg-blue-50 text-accent':'border-border text-secondary'}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {all.length===0 ? (
          <div className="p-10 text-center text-secondary text-sm">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                {['ID','Type','Vehicle','Customer','Amount','Status','Date',''].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400 whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border dark:divide-gray-700">
                {all.map(b=>(
                  <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-accent whitespace-nowrap">{b.id}</td>
                    <td className="px-4 py-3"><span className={`badge ${b.type==='Ride'?'bg-blue-100 text-accent':'bg-purple-100 text-purple-700'}`}>{b.type}</span></td>
                    <td className="px-4 py-3 text-xs font-medium text-primary dark:text-white whitespace-nowrap">{b.vehicle||b.category||'—'}</td>
                    <td className="px-4 py-3 text-xs text-secondary whitespace-nowrap">{b.customerName||'—'}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-primary dark:text-white whitespace-nowrap">₹{(b.total||b.fare||0).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><span className={`badge ${b.status==='Cancelled'?'bg-red-100 text-red-600':b.status==='Completed'?'bg-green-100 text-green-700':b.status==='Approved'?'bg-emerald-100 text-emerald-700':b.status==='Pending'?'bg-orange-100 text-orange-600':'bg-blue-100 text-accent'}`}>{b.status||'Confirmed'}</span></td>
                    <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">{new Date(b.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {b.status !== 'Approved' && b.status !== 'Completed' && b.status !== 'Cancelled' && (
                          <button onClick={() => { updateBookingStatus(b.id, 'Approved'); toast('Booking Approved!', 'success') }} className="text-emerald-500 hover:text-emerald-700 transition-colors" title="Approve">
                            <Check size={16}/>
                          </button>
                        )}
                        {b.status !== 'Cancelled' && (
                          <button onClick={() => { cancelBooking(b.id); toast('Booking Cancelled.', 'info') }} className="text-red-400 hover:text-red-600 transition-colors" title="Cancel/Reject">
                            <Trash2 size={16}/>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Settings Panel ────────────────────────────────────────────────────────────
function SettingsPanel() {
  const { currentUser, resetPassword } = useAuth();
  const toast = useGlobalToast();
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleChangePass = async () => {
    if (!newPass || newPass.length < 8) { toast('Password must be at least 8 characters.','error'); return; }
    if (newPass !== confirm) { toast('Passwords do not match.','error'); return; }
    try {
      await resetPassword(currentUser?.email, newPass);
      toast('Password updated successfully!','success');
      setNewPass(''); setConfirm('');
    } catch (err) {
      toast(err.message || 'Unable to update password.','error');
    }
  };

  const users = safeGet('er_users');
  const rides = safeGet('er_rides');
  const bookings = safeGet('er_bookings');

  return (
    <div className="max-w-lg space-y-5">
      <h1 className="font-heading font-bold text-xl text-primary dark:text-white">Settings</h1>

      <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
        <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">Change Password</h2>
        <div className="space-y-3">
          <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="New password" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
          <input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Confirm password" className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
          <button onClick={handleChangePass} className="btn-primary text-sm">Update Password</button>
        </div>
      </div>

      <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
        <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">Storage Info</h2>
        <div className="space-y-2">
          {[['Registered Users', users.length],['Ride History', rides.length],['Rental Bookings', bookings.length]].map(([l,v])=>(
            <div key={l} className="flex justify-between text-sm py-2 border-b border-border dark:border-gray-700 last:border-0">
              <span className="text-secondary dark:text-gray-400">{l}</span>
              <span className="font-medium text-primary dark:text-white">{v} records</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Promo Codes Panel ────────────────────────────────────────────────────────
function PromoPanel() {
  const codes = [
    { code:'SAVE10',  desc:'10% off your first rental',     type:'percent', value:10 },
    { code:'FIRST50', desc:'₹50 off for first-time users',  type:'flat',    value:50 },
    { code:'RIDE100', desc:'₹100 off on rides over ₹500',   type:'flat',    value:100},
    { code:'WELCOME', desc:'15% welcome discount',           type:'percent', value:15 },
  ];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-primary dark:text-white">Promo Codes</h1>
        <p className="text-secondary text-sm mt-1">Manage discount codes used by customers</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {codes.map(c => (
          <div key={c.code} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <span className="font-mono font-bold text-lg text-accent">{c.code}</span>
              <span className={`badge ${c.type==='percent'?'bg-blue-100 text-blue-700':'bg-green-100 text-green-700'}`}>
                {c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`}
              </span>
            </div>
            <p className="text-sm text-secondary dark:text-gray-400">{c.desc}</p>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <p className="text-sm text-secondary dark:text-gray-400">
          ℹ️ Promo code creation and expiry management will be available in a future update.
          Currently codes are validated client-side.
        </p>
      </div>
    </div>
  );
}

// ── Reports Panel ────────────────────────────────────────────────────────────
function ReportsPanel() {
  const { stats, bookings, rideHistory } = useApp();
  const all = [...bookings, ...rideHistory];
  const byMonth = {};
  all.forEach(b => {
    const m = new Date(b.createdAt).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    byMonth[m] = (byMonth[m]||0) + (b.total||b.fare||0);
  });
  const months = Object.entries(byMonth).slice(-6);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-primary dark:text-white">Reports</h1>
        <p className="text-secondary text-sm mt-1">Revenue and booking analytics overview</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label:'Total Revenue',  value:`₹${(stats.totalRevenue||0).toLocaleString('en-IN')}` },
          { label:'Total Bookings', value: stats.totalBookings },
          { label:'Avg per Booking', value: stats.totalBookings > 0 ? `₹${Math.round(stats.totalRevenue/stats.totalBookings).toLocaleString('en-IN')}` : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="card p-5">
            <p className="text-xs text-secondary dark:text-gray-400 mb-1">{label}</p>
            <p className="font-heading font-bold text-2xl text-primary dark:text-white">{value}</p>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <p className="text-xs font-bold text-secondary dark:text-gray-400 uppercase tracking-wider mb-4">
          Monthly Revenue
        </p>
        {months.length === 0 ? (
          <p className="text-sm text-secondary dark:text-gray-400">No revenue data yet.</p>
        ) : (
          <div className="space-y-3">
            {months.map(([month, rev]) => {
              const maxRev = Math.max(...months.map(m => m[1]), 1);
              return (
                <div key={month} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-secondary dark:text-gray-400">{month}</span>
                    <span className="font-semibold text-primary dark:text-white">₹{rev.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full transition-all" style={{width:`${(rev/maxRev*100).toFixed(1)}%`}}/>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Enquiries Panel ──────────────────────────────────────────────────────────
function EnquiriesPanel() {
  const { enquiries = [] } = useApp();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-primary dark:text-white">Enquiries</h1>
        <p className="text-secondary text-sm mt-1">{enquiries.length} total enquiries</p>
      </div>
      {enquiries.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📩</div>
          <p className="text-secondary dark:text-gray-400 text-sm">No enquiries yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {enquiries.map((e, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-primary dark:text-white">{e.name || 'Anonymous'}</p>
                  <p className="text-xs text-secondary">{e.email || '—'}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{e.message}</p>
                </div>
                <p className="text-xs text-muted shrink-0">
                  {e.createdAt ? new Date(e.createdAt).toLocaleDateString('en-IN') : '—'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main SuperAdmin Layout ────────────────────────────────────────────────────
export default function SuperAdmin() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white dark:bg-gray-900 border-b border-border dark:border-gray-700 px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button onClick={()=>setSidebarOpen(v=>!v)} className="lg:hidden p-2 text-secondary dark:text-gray-300 hover:text-primary">
            <Menu size={20}/>
          </button>
          <h2 className="font-heading font-semibold text-sm text-primary dark:text-white">EasyRide · Super Admin Panel</h2>
          <div className="ml-auto flex items-center gap-2">
            <span className="badge bg-red-100 text-red-700">Super Admin</span>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Routes>
            <Route index element={<Dashboard/>}/>
            <Route path="admins"    element={<MidAdmins/>}/>
            <Route path="users"     element={<UsersPanel/>}/>
            <Route path="vehicles"  element={<VehiclesPanel/>}/>
            <Route path="bookings"  element={<BookingsPanel/>}/>
            <Route path="promos"    element={<PromoPanel/>}/>
            <Route path="reports"   element={<ReportsPanel/>}/>
            <Route path="enquiries" element={<EnquiriesPanel/>}/>
            <Route path="settings"  element={<SettingsPanel/>}/>
            <Route path="*"         element={<Dashboard/>}/>
          </Routes>
        </main>
      </div>
    </div>
  );
}
