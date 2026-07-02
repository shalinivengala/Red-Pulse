import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { fetchProfile } from '../../store/authSlice';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Package, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/bloodbank/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/bloodbank/profile', label: 'Organisation Profile', icon: User },
  { to: '/bloodbank/inventory', label: 'Inventory', icon: Package },
];

const BloodBankProfile = () => {
  const dispatch = useDispatch();
  const [profile, setProfile] = useState(null);
  const [bloodBank, setBloodBank] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/auth/profile'),
      api.get('/bloodbank/my').catch(() => ({ data: { bloodBank: null } })),
    ]).then(([profileRes, bbRes]) => {
      const u = profileRes.data.user;
      setProfile(u);
      setBloodBank(bbRes.data.bloodBank);
      setForm({
        name: u.name || '',
        organizationName: u.organizationName || '',
        phone: u.phone || '',
        city: u.city || '',
      });
    }).catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      dispatch(fetchProfile());
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const totalUnits = bloodBank?.inventory?.reduce((s, i) => s + i.unitsAvailable, 0) || 0;
  const lowStock = bloodBank?.inventory?.filter((i) => i.unitsAvailable < 3) || [];

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Blood Bank Panel" />
      <div className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold">Organisation Profile</h1>

        <div className="card flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
            style={{ background: 'linear-gradient(135deg, #dc2626, #7f1d1d)' }}
          >
            🩸
          </div>
          <div>
            <p className="text-xl font-bold">{profile?.organizationName || profile?.name}</p>
            <p className="text-gray-500 text-sm">{profile?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs rounded-full">
              Blood Bank
            </span>
          </div>
          {bloodBank && (
            <div className="ml-auto text-right">
              <p className="text-3xl font-extrabold text-primary-600">{totalUnits}</p>
              <p className="text-xs text-gray-500">Total Units in Stock</p>
            </div>
          )}
        </div>

        {lowStock.length > 0 && (
          <div className="card border-l-4 border-red-500 bg-red-50 dark:bg-red-900/10">
            <p className="font-semibold text-red-600 mb-2">⚠️ Low Stock Alert</p>
            <div className="flex flex-wrap gap-2">
              {lowStock.map((i) => (
                <span key={i.bloodGroup} className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-sm font-medium">
                  {i.bloodGroup}: {i.unitsAvailable} units
                </span>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="card space-y-4 max-w-lg">
          <h2 className="font-semibold text-lg">Edit Organisation Information</h2>
          <div>
            <label className="label">Contact Person Name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Organisation Name</label>
            <input
              className="input-field"
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              placeholder="e.g. Red Cross Blood Bank"
            />
          </div>
          <div>
            <label className="label">Phone</label>
            <input
              className="input-field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="label">City / Location</label>
            <input
              className="input-field"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {bloodBank && (
          <div className="card">
            <h2 className="font-semibold mb-4">Current Inventory Summary</h2>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {BLOOD_GROUPS.map((bg) => {
                const item = bloodBank.inventory?.find((i) => i.bloodGroup === bg);
                const units = item?.unitsAvailable || 0;
                return (
                  <div
                    key={bg}
                    className={`text-center p-3 rounded-lg ${units < 3 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-gray-800'}`}
                  >
                    <p className="font-bold text-primary-600 text-sm">{bg}</p>
                    <p className={`text-2xl font-extrabold ${units < 3 ? 'text-red-600' : ''}`}>{units}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="card max-w-lg">
          <h2 className="font-semibold mb-3">Account Details</h2>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p><span className="font-medium text-gray-900 dark:text-white">Email:</span> {profile?.email}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Verified:</span> {profile?.verified ? '✅ Verified' : '⏳ Pending'}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Status:</span> {profile?.isActive ? '🟢 Active' : '🔴 Inactive'}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Registered:</span> {new Date(profile?.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodBankProfile;
