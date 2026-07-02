import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { fetchProfile } from '../../store/authSlice';
import { LayoutDashboard, User, Clock, Heart, Bell } from 'lucide-react';

const sidebarLinks = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/availability', label: 'Availability', icon: Clock },
  { to: '/donor/requests', label: 'Requests', icon: Bell },
  { to: '/donor/history', label: 'Donation History', icon: Heart },
];

const statuses = [
  { value: 'available', label: 'Available', color: 'border-green-500 bg-green-50 dark:bg-green-900/20', desc: 'Ready to donate' },
  { value: 'busy', label: 'Busy', color: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20', desc: 'Limited availability' },
  { value: 'unavailable', label: 'Unavailable', color: 'border-red-500 bg-red-50 dark:bg-red-900/20', desc: 'Not available now' },
];

const DonorAvailability = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [current, setCurrent] = useState(user?.availability || 'available');
  const [loading, setLoading] = useState(false);

  const updateStatus = async (status) => {
    setLoading(true);
    try {
      await api.put('/donors/availability', { availability: status });
      setCurrent(status);
      dispatch(fetchProfile());
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error('Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Donor Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Update Availability</h1>
        <div className="grid sm:grid-cols-3 gap-4 max-w-2xl">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => updateStatus(s.value)}
              disabled={loading}
              className={`card border-2 text-left transition ${s.color} ${current === s.value ? 'ring-2 ring-primary-500' : ''}`}
            >
              <p className="font-semibold capitalize">{s.label}</p>
              <p className="text-sm text-gray-500 mt-1">{s.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DonorAvailability;
