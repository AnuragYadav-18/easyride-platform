import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Plus, UserCheck } from 'lucide-react';
import { useGlobalToast } from '../App';
import { adminApi } from '../services/adminApi';

const emptyForm = { name: '', email: '', phone: '', password: '', assignedCity: '' };

const mapAdmin = (admin) => ({
  ...admin,
  assignedCity: admin.city || '',
});

export default function SuperAdminMidAdmins() {
  const navigate = useNavigate();
  const toast = useGlobalToast();
  const [admins, setAdmins] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.listMidAdmins();
      setAdmins(Array.isArray(response) ? response.map(mapAdmin) : []);
    } catch (err) {
      setError(err.message || 'Unable to load Mid Admins.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      setError('Name, email, phone and password are required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await adminApi.createMidAdmin({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
        city: form.assignedCity.trim() || null,
      });
      setForm(emptyForm);
      setShowForm(false);
      await loadAdmins();
      toast('Mid Admin created successfully!', 'success');
    } catch (err) {
      setError(err.message || 'Unable to create Mid Admin.');
    } finally {
      setSaving(false);
    }
  };

  const handleBlock = async (admin) => {
    setError('');
    try {
      const updated = await adminApi.setMidAdminBlocked(admin.id, !admin.blocked);
      setAdmins((current) => current.map((item) =>
        item.id === admin.id ? mapAdmin(updated) : item
      ));
      toast(updated.blocked ? 'Mid Admin blocked.' : 'Mid Admin unblocked.', 'success');
    } catch (err) {
      setError(err.message || 'Unable to update Mid Admin status.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-border dark:border-gray-700 px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
        <Link to="/superadmin" className="p-2 text-secondary hover:text-primary dark:hover:text-white" aria-label="Back to Super Admin">
          <ArrowLeft size={18} />
        </Link>
        <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center text-white font-bold">S</div>
        <div>
          <h1 className="font-heading font-semibold text-sm text-primary dark:text-white">EasyRide · Mid Admin Management</h1>
          <p className="text-xs text-secondary">Backend-backed administration</p>
        </div>
        <span className="ml-auto badge bg-red-100 text-red-700">Super Admin</span>
      </header>

      <main className="max-w-7xl mx-auto p-4 lg:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-xl text-primary dark:text-white">Mid Admins</h2>
            <p className="text-secondary text-sm mt-1">Manage backend Mid Admin accounts and access.</p>
          </div>
          <button onClick={() => { setShowForm((value) => !value); setError(''); }} className="btn-primary text-sm px-4 py-2">
            <Plus size={15} /> Create Mid Admin
          </button>
        </div>

        {error && (
          <div className="card dark:bg-gray-800 dark:border-gray-700 p-3 text-sm text-red-600 flex items-center gap-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {showForm && (
          <div className="card dark:bg-gray-800 dark:border-gray-700 p-5">
            <h3 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">New Mid Admin</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {[
                ['Full Name', 'text', 'name', 'Suresh Kumar'],
                ['Email', 'email', 'email', 'suresh@easyride.in'],
                ['Phone', 'tel', 'phone', '9876500001'],
                ['Password', 'password', 'password', 'Min 8 chars'],
                ['Assigned City', 'text', 'assignedCity', 'Bhopal'],
              ].map(([label, type, field, placeholder]) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[field]}
                    onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
                    placeholder={placeholder}
                    className="input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
              <button onClick={handleCreate} disabled={saving} className="btn-primary text-sm disabled:opacity-60">
                {saving ? 'Creating…' : 'Create Mid Admin'}
              </button>
            </div>
          </div>
        )}

        <div className="card dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-secondary text-sm">Loading Mid Admins…</div>
          ) : admins.length === 0 ? (
            <div className="p-10 text-center text-secondary text-sm">
              <UserCheck size={28} className="mx-auto mb-2 opacity-60" />
              No Mid Admins found in the backend.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                    {['ID', 'Name', 'Email', 'Phone', 'City', 'Status', 'Actions'].map((heading) => (
                      <th key={heading} className="px-4 py-3 text-left text-xs font-semibold text-secondary dark:text-gray-400">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-gray-700">
                  {admins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-accent">{admin.id}</td>
                      <td className="px-4 py-3 font-medium text-primary dark:text-white">{admin.name}</td>
                      <td className="px-4 py-3 text-xs text-secondary">{admin.email}</td>
                      <td className="px-4 py-3 text-xs text-secondary">{admin.phone}</td>
                      <td className="px-4 py-3 text-xs text-secondary">{admin.assignedCity || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${admin.blocked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                          {admin.blocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleBlock(admin)}
                          className={`text-xs px-2 py-1 rounded border transition-colors flex items-center gap-1 ${admin.blocked ? 'border-green-300 text-green-600 hover:bg-green-50' : 'border-orange-300 text-orange-600 hover:bg-orange-50'}`}
                        >
                          <Check size={12} />
                          {admin.blocked ? 'Unblock' : 'Block'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-xs text-secondary dark:text-gray-500">
          Delete remains intentionally unavailable here until backend ownership transfer for vehicles and drivers is implemented.
        </p>
      </main>
    </div>
  );
}
