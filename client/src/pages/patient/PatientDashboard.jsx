import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import SOSButton from '../../components/SOSButton';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusColor } from '../../utils/constants';
import { LayoutDashboard, Search, AlertCircle, FileText, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/profile', label: 'My Profile', icon: User },
  { to: '/patient/search', label: 'Search Donors', icon: Search },
  { to: '/patient/emergency', label: 'Emergency Request', icon: AlertCircle },
  { to: '/patient/requests', label: 'My Requests', icon: FileText },
];

const PatientDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/requests').then(({ data }) => setRequests(data.requests || [])).finally(() => setLoading(false));
  }, []);

  const handleSOS = async () => {
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        await api.post('/requests', {
          bloodGroup: 'O+',
          units: 2,
          hospital: 'Emergency',
          location: 'SOS Location',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          urgency: 'critical',
          requiredDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
          isSOS: true,
        });
        toast.success('SOS Emergency request sent!');
      });
    } catch {
      toast.error('Failed to send SOS');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar links={sidebarLinks} title="Patient Panel" />
        <div className="flex-1 space-y-6">
          <h1 className="text-2xl font-bold">Patient Dashboard</h1>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="stat-card"><p className="text-sm text-gray-500">Total Requests</p><p className="text-2xl font-bold">{requests.length}</p></div>
            <div className="stat-card"><p className="text-sm text-gray-500">Active</p><p className="text-2xl font-bold">{requests.filter((r) => !['completed', 'cancelled'].includes(r.status)).length}</p></div>
            <div className="stat-card"><p className="text-sm text-gray-500">Completed</p><p className="text-2xl font-bold">{requests.filter((r) => r.status === 'completed').length}</p></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Link to="/patient/search" className="card hover:shadow-md transition text-center py-8">
              <Search className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-semibold">Search Donors</p>
            </Link>
            <Link to="/patient/emergency" className="card hover:shadow-md transition text-center py-8 border-2 border-red-200 dark:border-red-900">
              <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <p className="font-semibold text-red-600">Emergency Request</p>
            </Link>
          </div>
          <div className="card">
            <h2 className="font-semibold mb-4">Recent Requests</h2>
            {requests.slice(0, 5).map((r) => (
              <div key={r._id} className="flex justify-between items-center py-2 border-b dark:border-gray-800 last:border-0">
                <span>{r.bloodGroup} — {r.hospital}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <SOSButton onClick={handleSOS} />
    </>
  );
};

export default PatientDashboard;
