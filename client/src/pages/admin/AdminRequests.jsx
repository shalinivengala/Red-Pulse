import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusColor } from '../../utils/constants';
import { LayoutDashboard, Users, FileText, BarChart3, Download, Trash2, Shield } from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/requests').then(({ data }) => setRequests(data.requests || [])).finally(() => setLoading(false));
  useEffect(load, []);

  const removeRequest = async (id) => {
    if (!confirm('Remove this request?')) return;
    await api.delete(`/admin/requests/${id}`);
    toast.success('Request removed');
    load();
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Manage Requests</h1>
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="card flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold">{r.bloodGroup} — {r.units} units — {r.hospital}</p>
                <p className="text-sm text-gray-500">By: {r.requesterId?.name} • {formatDate(r.createdAt)} • Priority: {r.priorityScore}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
              </div>
              <button onClick={() => removeRequest(r._id)} className="btn-danger flex items-center gap-1 text-sm">
                <Trash2 className="w-4 h-4" /> Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminRequests;
