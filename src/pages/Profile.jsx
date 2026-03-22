import { useState } from 'react';
import { Lock, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useGlobalToast } from '../App';
import LocationCascade from '../components/shared/LocationCascade';

export default function Profile() {
  useDocumentTitle('My Profile', 'Manage your EasyRide profile');
  const { currentUser, updateProfile } = useAuth();
  const toast = useGlobalToast();

  const [email, setEmail]       = useState(currentUser?.email || '');
  const [state, setState]       = useState(currentUser?.state || '');
  const [city, setCity]         = useState(currentUser?.city || '');
  const [district, setDistrict] = useState(currentUser?.district || '');
  const [newPass, setNewPass]   = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      e.email = 'Enter a valid email address.';
    if (!state)    e.state    = 'Please select state.';
    if (!city)     e.city     = 'Please select city.';
    if (!district) e.district = 'Please select district.';
    if (newPass) {
      if (newPass.length < 8) e.password = 'Password must be at least 8 characters.';
      if (!/[A-Z]/.test(newPass)) e.password = 'Must include uppercase letter.';
      if (!/[0-9]/.test(newPass)) e.password = 'Must include a number.';
      if (!/[!@#$%^&*]/.test(newPass)) e.password = 'Must include special character.';
      if (newPass !== confirmPass) e.confirm = 'Passwords do not match.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const updates = { email: email.trim(), state, city, district };
      if (newPass) updates.password = newPass;
      await updateProfile(updates);
      setNewPass(''); setConfirmPass('');
      toast('Profile updated successfully!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-bg py-8">
      <div className="max-w-2xl mx-auto px-4 lg:px-6">
        <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-1">My Profile</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Manage your account details</p>

        <div className="space-y-5">
          {/* Locked fields */}
          <div className="card p-5">
            <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4 flex items-center gap-2">
              <Lock size={16} className="text-muted"/> Locked Information
            </h2>
            <p className="text-xs text-muted mb-4">These fields cannot be changed after registration.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ['Full Name', currentUser?.name],
                ['Mobile Number', `+91 ${currentUser?.phone}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1">{label}</label>
                  <div className="input-field bg-gray-50 dark:bg-gray-700 text-muted dark:text-gray-400 cursor-not-allowed flex items-center justify-between">
                    <span>{value}</span>
                    <Lock size={13} className="text-muted"/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable fields */}
          <div className="card p-5">
            <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">
              ✏️ Editable Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-secondary dark:text-gray-400 mb-1.5">Email Address</label>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  className={`input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.email?'border-red-400':''}`}/>
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card p-5">
            <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">
              📍 Location
            </h2>
            <LocationCascade
              state={state} city={city} district={district}
              onStateChange={setState} onCityChange={setCity} onDistrictChange={setDistrict}
              errors={errors} showGPS={true}
            />
          </div>

          {/* Change Password */}
          <div className="card p-5">
            <h2 className="font-heading font-semibold text-base text-primary dark:text-white mb-4">
              🔑 Change Password
            </h2>
            <p className="text-xs text-muted mb-4">Leave blank to keep current password.</p>
            <div className="space-y-3">
              <div className="relative">
                <input type={showPass?'text':'password'} value={newPass}
                  onChange={e=>setNewPass(e.target.value)}
                  placeholder="New password"
                  className={`input-field pr-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.password?'border-red-400':''}`}/>
                <button type="button" onClick={()=>setShowPass(v=>!v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
                  {showPass?<EyeOff size={14}/>:<Eye size={14}/>}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
              <input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)}
                placeholder="Confirm new password"
                className={`input-field dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.confirm?'border-red-400':''}`}/>
              {errors.confirm && <p className="text-xs text-red-500">{errors.confirm}</p>}
            </div>
          </div>

          <button onClick={handleSave} disabled={saving}
            className="btn-primary w-full justify-center py-3 disabled:opacity-60">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Saving…</>
              : <><Check size={16}/> Save Changes</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
