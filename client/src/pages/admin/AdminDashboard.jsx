import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { LayoutDashboard, Users, FileText, BarChart3, Download, Shield } from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" />;

  const cards = [
    { label: 'Total Donors', value: stats?.totalDonors, color: 'text-primary-600' },
    { label: 'Active Requests', value: stats?.activeRequests, color: 'text-orange-600' },
    { label: 'Completed Donations', value: stats?.completedDonations, color: 'text-green-600' },
    { label: 'Hospitals', value: stats?.hospitalsRegistered, color: 'text-blue-600' },
    { label: 'Blood Banks', value: stats?.bloodBanksRegistered, color: 'text-purple-600' },
    { label: 'Pending Verifications', value: stats?.pendingVerifications, color: 'text-yellow-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="stat-card">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-3xl font-extrabold ${c.color}`}>{c.value ?? 0}</p>
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link to="/admin/users" className="card hover:shadow-md transition text-center py-6">
            <Users className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <p className="font-semibold">Manage Users</p>
          </Link>
          <Link to="/admin/analytics" className="card hover:shadow-md transition text-center py-6">
            <BarChart3 className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <p className="font-semibold">View Analytics</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
