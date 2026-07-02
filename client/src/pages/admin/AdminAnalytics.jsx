import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Users, FileText, BarChart3, Download, Shield } from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const COLORS = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed', '#db2777', '#0891b2'];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then(({ data }) => setAnalytics(data.analytics)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" />;

  const donationData = Object.entries(analytics?.monthlyDonations || {}).map(([month, units]) => ({ month, units }));
  const requestData = Object.entries(analytics?.requestTrend || {}).map(([month, count]) => ({ month, count }));
  const demandData = BLOOD_GROUPS.map((bg) => ({
    name: bg,
    demand: analytics?.bloodGroupDemand?.[bg]?.requests || 0,
    available: analytics?.bloodGroupAvailability?.[bg] || 0,
  }));
  const pieData = BLOOD_GROUPS.map((bg) => ({
    name: bg,
    value: analytics?.bloodGroupDemand?.[bg]?.requests || 0,
  })).filter((d) => d.value > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1 space-y-8">
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>

        <div className="card">
          <h2 className="font-semibold mb-4">Monthly Donations</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={donationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="units" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Emergency Request Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={requestData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#dc2626" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-semibold mb-4">Blood Group Demand vs Availability</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={demandData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="demand" fill="#dc2626" name="Demand" />
                <Bar dataKey="available" fill="#16a34a" name="Available" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h2 className="font-semibold mb-4">Blood Group Demand Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData.length ? pieData : [{ name: 'No Data', value: 1 }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {(pieData.length ? pieData : [{ name: 'No Data', value: 1 }]).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
