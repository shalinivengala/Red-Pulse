import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Package, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/bloodbank/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/bloodbank/profile', label: 'Organisation Profile', icon: User },
  { to: '/bloodbank/inventory', label: 'Inventory', icon: Package },
];

const BloodBankDashboard = () => {
  const [bloodBank, setBloodBank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bloodbank/my').then(({ data }) => setBloodBank(data.bloodBank)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" />;

  const totalUnits = bloodBank?.inventory?.reduce((sum, i) => sum + i.unitsAvailable, 0) || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Blood Bank Panel" />
      <div className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold">{bloodBank?.name || 'Blood Bank Dashboard'}</h1>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="stat-card"><p className="text-sm text-gray-500">Total Units</p><p className="text-2xl font-bold">{totalUnits}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-500">Blood Groups</p><p className="text-2xl font-bold">{BLOOD_GROUPS.length}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-500">Location</p><p className="text-lg font-bold">{bloodBank?.location || 'N/A'}</p></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {bloodBank?.inventory?.map((item) => (
            <div key={item.bloodGroup} className={`card text-center ${item.unitsAvailable < 3 ? 'border-red-300 dark:border-red-800' : ''}`}>
              <p className="text-xl font-bold text-primary-600">{item.bloodGroup}</p>
              <p className="text-3xl font-extrabold">{item.unitsAvailable}</p>
              <p className="text-xs text-gray-500">units</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BloodBankDashboard;
