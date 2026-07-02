import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import MapView from '../../components/MapView';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS } from '../../utils/constants';
import { LayoutDashboard, Search, AlertCircle, FileText, MapPin, Phone, User } from 'lucide-react';

const sidebarLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/profile', label: 'My Profile', icon: User },
  { to: '/patient/search', label: 'Search Donors', icon: Search },
  { to: '/patient/emergency', label: 'Emergency Request', icon: AlertCircle },
  { to: '/patient/requests', label: 'My Requests', icon: FileText },
];

const SearchDonors = () => {
  const [filters, setFilters] = useState({ bloodGroup: 'O+', city: '', maxDistance: 50, sortBy: 'distance' });
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState(null);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => toast.error('Location access denied')
    );
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (coords) {
        params.latitude = coords.lat;
        params.longitude = coords.lng;
      }
      const { data } = await api.get('/search', { params });
      setDonors(data.donors || []);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Patient Panel" />
      <div className="flex-1 space-y-6">
        <h1 className="text-2xl font-bold">Search Donors</h1>
        <div className="card">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="label">Blood Group</label>
              <select className="input-field" value={filters.bloodGroup} onChange={(e) => setFilters({ ...filters, bloodGroup: e.target.value })}>
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input className="input-field" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} placeholder="Hyderabad" />
            </div>
            <div>
              <label className="label">Max Distance (km)</label>
              <input type="number" className="input-field" value={filters.maxDistance} onChange={(e) => setFilters({ ...filters, maxDistance: e.target.value })} />
            </div>
            <div>
              <label className="label">Sort By</label>
              <select className="input-field" value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}>
                <option value="distance">Nearest First</option>
                <option value="eligible">Most Eligible</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={getLocation} className="btn-secondary flex items-center gap-1"><MapPin className="w-4 h-4" /> Use My Location</button>
            <button onClick={handleSearch} className="btn-primary" disabled={loading}>{loading ? 'Searching...' : 'Search'}</button>
          </div>
        </div>

        {coords && (
          <MapView
            center={[coords.lat, coords.lng]}
            markers={donors.filter((d) => d.latitude).map((d) => ({
              lat: d.latitude || coords.lat,
              lng: d.longitude || coords.lng,
              popup: {
                name: d.name,
                bloodGroup: d.bloodGroup,
                phone: d.phone,
                address: d.city
              }
            }))}
            height="250px"
          />
        )}

        <div className="space-y-3">
          {donors.map((d) => (
            <div key={d._id} className="card flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{d.name} <span className="text-primary-600">{d.bloodGroup}</span></p>
                <p className="text-sm text-gray-500">{d.city} {d.distance != null && `• ${d.distance} km`}</p>
                <p className="text-sm capitalize">Status: {d.availability} {d.eligible ? '• Eligible' : '• Not eligible'}</p>
              </div>
              <a href={`tel:${d.phone}`} className="btn-primary flex items-center gap-1 text-sm"><Phone className="w-4 h-4" /> Contact</a>
            </div>
          ))}
          {donors.length === 0 && !loading && <p className="text-gray-500 text-center py-8">Search for donors to see results</p>}
        </div>
      </div>
    </div>
  );
};

export default SearchDonors;
