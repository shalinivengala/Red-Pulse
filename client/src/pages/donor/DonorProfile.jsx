import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, User, Clock, Heart, Bell } from 'lucide-react';

const sidebarLinks = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/availability', label: 'Availability', icon: Clock },
  { to: '/donor/requests', label: 'Requests', icon: Bell },
  { to: '/donor/history', label: 'Donation History', icon: Heart },
];

const DonorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/profile').then(({ data }) => {
      setProfile(data.user);
      setForm({
        name: data.user.name,
        phone: data.user.phone,
        city: data.user.city,
        bloodGroup: data.user.bloodGroup,
        age: data.user.donorProfile?.age || 25,
        gender: data.user.donorProfile?.gender || 'male',
        weight: data.user.donorProfile?.weight || 60,
        hemoglobinLevel: data.user.donorProfile?.hemoglobinLevel || 14,
        lastDonationDate: data.user.donorProfile?.lastDonationDate ? new Date(data.user.donorProfile.lastDonationDate).toISOString().split('T')[0] : '',
        surgeryLast6Months: !!data.user.donorProfile?.surgeryLast6Months,
        infectiousDiseases: !!data.user.donorProfile?.infectiousDiseases,
        onMedication: !!data.user.donorProfile?.onMedication,
        recentTransfusion: !!data.user.donorProfile?.recentTransfusion,
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', { name: form.name, phone: form.phone, city: form.city, bloodGroup: form.bloodGroup });
      await api.put('/donors/me/profile', {
        age: form.age,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        city: form.city,
        weight: form.weight,
        hemoglobinLevel: form.hemoglobinLevel,
        lastDonationDate: form.lastDonationDate || null,
        surgeryLast6Months: form.surgeryLast6Months,
        infectiousDiseases: form.infectiousDiseases,
        onMedication: form.onMedication,
        recentTransfusion: form.recentTransfusion,
      });
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  const isEligible = profile?.donorProfile?.eligible;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Donor Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">My Profile</h1>
        
        {/* Status and QR Banner */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {profile?.donorProfile?.qrCode && (
            <div className="card text-center flex flex-col justify-center items-center">
              <h3 className="font-semibold mb-3">Donor QR Identity</h3>
              <img src={profile.donorProfile.qrCode} alt="Donor QR" className="w-32 h-32" />
            </div>
          )}
          <div className="card flex flex-col justify-center items-center">
            <h3 className="font-semibold mb-3">Eligibility Status</h3>
            <span className={`text-lg font-bold px-6 py-2 rounded-full ${
              isEligible ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {isEligible ? '✓ Eligible to Donate' : '✗ Not Eligible'}
            </span>
            {!isEligible && (
              <p className="text-xs text-gray-500 mt-2 text-center max-w-xs">
                You do not meet one or more health criteria. Update details below or retake the quiz.
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="card space-y-4 max-w-lg">
          {['name', 'phone', 'city'].map((f) => (
            <div key={f}>
              <label className="label capitalize">{f}</label>
              <input className="input-field" value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
            </div>
          ))}
          <div>
            <label className="label">Blood Group</label>
            <select className="input-field" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Age</label>
              <input type="number" className="input-field" value={form.age} onChange={(e) => setForm({ ...form, age: +e.target.value })} />
            </div>
            <div>
              <label className="label">Gender</label>
              <select className="input-field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Weight (kg)</label>
              <input type="number" className="input-field" value={form.weight || ''} onChange={(e) => setForm({ ...form, weight: +e.target.value })} />
            </div>
            <div>
              <label className="label">Hemoglobin Level (g/dl)</label>
              <input type="number" step="0.1" className="input-field" value={form.hemoglobinLevel || ''} onChange={(e) => setForm({ ...form, hemoglobinLevel: +e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Last Donation Date</label>
            <input type="date" className="input-field" value={form.lastDonationDate || ''} onChange={(e) => setForm({ ...form, lastDonationDate: e.target.value })} />
          </div>

          <div className="space-y-2 mt-2 border-t pt-4 border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300">Health History</h3>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.surgeryLast6Months} onChange={(e) => setForm({ ...form, surgeryLast6Months: e.target.checked })} />
                <span>Surgery in the last 6 months?</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.infectiousDiseases} onChange={(e) => setForm({ ...form, infectiousDiseases: e.target.checked })} />
                <span>Infectious diseases?</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.onMedication} onChange={(e) => setForm({ ...form, onMedication: e.target.checked })} />
                <span>Currently on medications?</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.recentTransfusion} onChange={(e) => setForm({ ...form, recentTransfusion: e.target.checked })} />
                <span>Recently received blood transfusion?</span>
              </label>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
};

export default DonorProfile;
