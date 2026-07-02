import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, ClipboardList, Package, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/hospital/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/hospital/profile', label: 'Hospital Profile', icon: User },
  { to: '/hospital/requirements', label: 'Blood Requirements', icon: ClipboardList },
  { to: '/hospital/inventory', label: 'Inventory', icon: Package },
];

const HospitalInventory = () => {
  const [bloodBanks, setBloodBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bloodbank').then(({ data }) => setBloodBanks(data.bloodBanks || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" />;

  const allInventory = {};
  bloodBanks.forEach((bb) => {
    bb.inventory?.forEach((item) => {
      allInventory[item.bloodGroup] = (allInventory[item.bloodGroup] || 0) + item.unitsAvailable;
    });
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Hospital Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Regional Blood Inventory</h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {BLOOD_GROUPS.map((bg) => (
            <div key={bg} className="stat-card text-center">
              <p className="text-2xl font-bold text-primary-600">{bg}</p>
              <p className="text-3xl font-extrabold">{allInventory[bg] || 0}</p>
              <p className="text-xs text-gray-500">units available</p>
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {bloodBanks.map((bb) => (
            <div key={bb._id} className="card">
              <h3 className="font-semibold mb-2">{bb.name}</h3>
              <p className="text-sm text-gray-500 mb-3">{bb.location}</p>
              <div className="flex flex-wrap gap-2">
                {bb.inventory?.map((item) => (
                  <span key={item.bloodGroup} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm">
                    {item.bloodGroup}: {item.unitsAvailable}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HospitalInventory;
