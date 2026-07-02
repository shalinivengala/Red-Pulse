import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { LayoutDashboard, Users, FileText, BarChart3, Download, Check, Ban, Shield } from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = filter ? { role: filter } : {};
    api.get('/admin/users', { params }).then(({ data }) => setUsers(data.users || [])).finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  const verifyUser = async (id, verified) => {
    await api.put(`/admin/users/${id}/verify`, { verified });
    toast.success(verified ? 'User verified' : 'Verification removed');
    load();
  };

  const toggleActive = async (id) => {
    await api.put(`/admin/users/${id}/toggle`);
    toast.success('User status updated');
    load();
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Manage Users</h1>
          <select className="input-field w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All Roles</option>
            {['donor', 'patient', 'hospital', 'bloodbank', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-800">
                <th className="text-left py-3 px-2">Name</th>
                <th className="text-left py-3 px-2">Email</th>
                <th className="text-left py-3 px-2">Role</th>
                <th className="text-left py-3 px-2">Verified</th>
                <th className="text-left py-3 px-2">Active</th>
                <th className="text-left py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b dark:border-gray-800">
                  <td className="py-3 px-2">{u.name}</td>
                  <td className="py-3 px-2">{u.email}</td>
                  <td className="py-3 px-2 capitalize">{u.role}</td>
                  <td className="py-3 px-2">{u.verified ? '✅' : '❌'}</td>
                  <td className="py-3 px-2">{u.isActive ? 'Active' : 'Inactive'}</td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1">
                      {!u.verified && u.role !== 'admin' && (
                        <button onClick={() => verifyUser(u._id, true)} className="p-1 hover:bg-green-100 dark:hover:bg-green-900/30 rounded" title="Verify">
                          <Check className="w-4 h-4 text-green-600" />
                        </button>
                      )}
                      {u.role !== 'admin' && (
                        <button onClick={() => toggleActive(u._id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded" title="Toggle Active">
                          <Ban className="w-4 h-4 text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
