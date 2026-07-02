import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Package, Plus, Minus, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/bloodbank/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/bloodbank/profile', label: 'Organisation Profile', icon: User },
  { to: '/bloodbank/inventory', label: 'Inventory', icon: Package },
];

const InventoryManagement = () => {
  const [bloodBank, setBloodBank] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/bloodbank/my').then(({ data }) => setBloodBank(data.bloodBank)).finally(() => setLoading(false));
  useEffect(load, []);

  const updateStock = async (bloodGroup, units, action) => {
    try {
      await api.put('/bloodbank/stock', { bloodGroup, units, action });
      toast.success('Stock updated');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Blood Bank Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Inventory Management</h1>
        <div className="grid sm:grid-cols-2 gap-4">
          {BLOOD_GROUPS.map((bg) => {
            const item = bloodBank?.inventory?.find((i) => i.bloodGroup === bg);
            const units = item?.unitsAvailable || 0;
            return (
              <div key={bg} className="card">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xl font-bold text-primary-600">{bg}</span>
                  <span className="text-2xl font-extrabold">{units}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateStock(bg, 1, 'add')} className="btn-primary flex-1 flex items-center justify-center gap-1 text-sm">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                  <button onClick={() => updateStock(bg, 1, 'remove')} className="btn-secondary flex-1 flex items-center justify-center gap-1 text-sm">
                    <Minus className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default InventoryManagement;
