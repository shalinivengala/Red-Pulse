import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { LayoutDashboard, ClipboardList, Package, BarChart3, User } from 'lucide-react';
import { formatDate, getStatusColor } from '../../utils/constants';

const sidebarLinks = [
  { to: '/hospital/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/hospital/profile', label: 'Hospital Profile', icon: User },
  { to: '/hospital/requirements', label: 'Blood Requirements', icon: ClipboardList },
  { to: '/hospital/inventory', label: 'Inventory', icon: Package },
];

const HospitalDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/requests'), api.get('/donations')])
      .then(([r, d]) => { setRequests(r.data.requests || []); setDonations(d.data.donations || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Hospital Panel" />
      <div className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold">Hospital Dashboard</h1>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="stat-card"><p className="text-sm text-gray-500">Active Requests</p><p className="text-2xl font-bold">{requests.filter((r) => !['completed', 'cancelled'].includes(r.status)).length}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-500">Total Requests</p><p className="text-2xl font-bold">{requests.length}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-500">Donations</p><p className="text-2xl font-bold">{donations.length}</p></div>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Recent Requests</h2>
          {requests.slice(0, 8).map((r) => (
            <div key={r._id} className="flex justify-between py-2 border-b dark:border-gray-800 last:border-0">
              <span>{r.bloodGroup} — {r.requesterId?.name || 'Unknown'}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
