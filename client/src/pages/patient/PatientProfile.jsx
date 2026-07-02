import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { fetchProfile } from '../../store/authSlice';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Search, AlertCircle, FileText, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/profile', label: 'My Profile', icon: User },
  { to: '/patient/search', label: 'Search Donors', icon: Search },
  { to: '/patient/emergency', label: 'Emergency Request', icon: AlertCircle },
  { to: '/patient/requests', label: 'My Requests', icon: FileText },
];

const PatientProfile = () => {
  const dispatch = useDispatch();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/profile').then(({ data }) => {
      setProfile(data.user);
      setForm({
        name: data.user.name || '',
        phone: data.user.phone || '',
        city: data.user.city || '',
        bloodGroup: data.user.bloodGroup || 'O+',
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

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Patient Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">My Profile</h1>

        <div className="card mb-6 flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #dc2626, #7f1d1d)' }}
          >
            {profile?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-xl font-bold">{profile?.name}</p>
            <p className="text-gray-500 text-sm">{profile?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full capitalize">
              {profile?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="card space-y-4 max-w-lg">
          <h2 className="font-semibold text-lg">Edit Information</h2>
          <div>
            <label className="label">Full Name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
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
            <label className="label">City</label>
            <input
              className="input-field"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Blood Group</label>
            <select
              className="input-field"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="card mt-6 max-w-lg">
          <h2 className="font-semibold mb-3">Account Details</h2>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p><span className="font-medium text-gray-900 dark:text-white">Email:</span> {profile?.email}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Email Verified:</span> {profile?.emailVerified ? '✅ Yes' : '❌ Not verified'}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Account Status:</span> {profile?.isActive ? '🟢 Active' : '🔴 Inactive'}</p>
            <p><span className="font-medium text-gray-900 dark:text-white">Member Since:</span> {new Date(profile?.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
