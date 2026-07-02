import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, Users, FileText, BarChart3, Download, Shield } from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const AdminReports = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/activity-logs').then(({ data }) => setLogs(data.logs || [])).finally(() => setLoading(false));
  }, []);

  const exportPDF = async () => {
    try {
      const { data } = await api.get('/admin/export-report', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'blood-donation-report.pdf';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Export failed');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Reports & Activity Logs</h1>
          <button onClick={exportPDF} className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" /> Export PDF Report
          </button>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {logs.map((log) => (
              <div key={log._id} className="flex justify-between py-2 border-b dark:border-gray-800 last:border-0 text-sm">
                <div>
                  <span className="font-medium">{log.action}</span>
                  {log.details && <span className="text-gray-500 ml-2">{log.details}</span>}
                </div>
                <span className="text-gray-400">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
            {logs.length === 0 && <p className="text-gray-500">No activity logs yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
