import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS, URGENCY_LEVELS } from '../../utils/constants';
import { LayoutDashboard, Search, AlertCircle, FileText, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/profile', label: 'My Profile', icon: User },
  { to: '/patient/search', label: 'Search Donors', icon: Search },
  { to: '/patient/emergency', label: 'Emergency Request', icon: AlertCircle },
  { to: '/patient/requests', label: 'My Requests', icon: FileText },
];

const EmergencyRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    bloodGroup: 'O+', units: 1, hospital: '', location: '', urgency: 'high',
    requiredDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    contactPhone: '', notes: '', isSOS: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        await api.post('/requests', {
          ...form,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          requiredDate: new Date(form.requiredDate),
        });
        toast.success('Emergency request created! Nearby donors notified.');
        navigate('/patient/requests');
      }, async () => {
        await api.post('/requests', { ...form, requiredDate: new Date(form.requiredDate) });
        toast.success('Request created!');
        navigate('/patient/requests');
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Patient Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Create Emergency Request</h1>
        <form onSubmit={handleSubmit} className="card max-w-2xl space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Blood Group</label>
              <select className="input-field" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Units Required</label>
              <input type="number" className="input-field" value={form.units} onChange={(e) => setForm({ ...form, units: +e.target.value })} min={1} />
            </div>
            <div>
              <label className="label">Hospital Name</label>
              <input className="input-field" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} required />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>
            <div>
              <label className="label">Urgency</label>
              <select className="input-field" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
                {URGENCY_LEVELS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Required Date</label>
              <input type="date" className="input-field" value={form.requiredDate} onChange={(e) => setForm({ ...form, requiredDate: e.target.value })} required />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input className="input-field" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isSOS} onChange={(e) => setForm({ ...form, isSOS: e.target.checked })} />
            <span className="text-sm font-medium text-red-600">Mark as SOS Emergency</span>
          </label>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Submit Emergency Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmergencyRequest;
