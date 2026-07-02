import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import MapView from '../../components/MapView';
import { getSocket } from '../../services/socket';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusColor, URGENCY_LEVELS } from '../../utils/constants';
import { LayoutDashboard, User, Clock, Heart, Bell, Check, X } from 'lucide-react';

const sidebarLinks = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/availability', label: 'Availability', icon: Clock },
  { to: '/donor/requests', label: 'Requests', icon: Bell },
  { to: '/donor/history', label: 'Donation History', icon: Heart },
];

const DonorRequests = () => {
  const { user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingRequestId, setTrackingRequestId] = useState(null);
  const [donorPos, setDonorPos] = useState(null);

  useEffect(() => {
    if (!trackingRequestId) {
      setDonorPos(null);
      return;
    }

    let watchId = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setDonorPos([lat, lng]);

          // Emit location to socket room
          const s = getSocket();
          s.emit('update_location', {
            requestId: trackingRequestId,
            latitude: lat,
            longitude: lng,
          });
        },
        (err) => {
          console.error('WatchPosition error:', err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [trackingRequestId]);

  const load = () => {
    api.get('/requests').then(({ data }) => setRequests(data.requests || [])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAccept = async (id) => {
    try {
      await api.put(`/requests/${id}/accept`);
      toast.success('Request accepted!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Donor Panel" />
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-6">Blood Requests</h1>
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-bold text-primary-600">{r.bloodGroup}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
                    {r.isSOS && <span className="px-2 py-0.5 bg-red-600 text-white text-xs rounded-full">SOS</span>}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{r.units} units • {r.hospital}</p>
                  <p className="text-sm text-gray-500">{r.location} • Required: {formatDate(r.requiredDate)}</p>
                  <p className="text-sm capitalize mt-1">Urgency: <span className="font-medium">{r.urgency}</span></p>
                </div>
                {['pending', 'notified'].includes(r.status) && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAccept(r._id)} className="btn-primary flex items-center gap-1 text-sm">
                      <Check className="w-4 h-4" /> Accept
                    </button>
                  </div>
                )}
                {r.status === 'accepted' && r.acceptedBy && (r.acceptedBy === user?._id || r.acceptedBy._id === user?._id) && (
                  <div className="flex gap-2">
                    {trackingRequestId === r._id ? (
                      <button
                        onClick={() => setTrackingRequestId(null)}
                        className="btn-danger flex items-center gap-1 text-sm"
                      >
                        <X className="w-4.5 h-4.5" /> Stop Navigation
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setTrackingRequestId(r._id);
                          if (user?.latitude && user?.longitude) {
                            setDonorPos([user.latitude, user.longitude]);
                          }
                        }}
                        className="btn-primary flex items-center gap-1 text-sm bg-green-600 hover:bg-green-700 hover:shadow-[0_0_20px_rgba(34,197,94,0.45)]"
                      >
                        <Check className="w-4 h-4" /> Share Location & Navigate
                      </button>
                    )}
                  </div>
                )}
              </div>
              {trackingRequestId === r._id && (
                <div className="mt-4 pt-4 border-t dark:border-gray-800 space-y-3">
                  <div className="text-sm font-semibold flex items-center gap-1.5 text-green-600 dark:text-green-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping inline-block" /> Live Sharing Active
                  </div>
                  <MapView
                    center={donorPos || [r.latitude || 17.385, r.longitude || 78.4867]}
                    zoom={14}
                    height="320px"
                    showRoute={!!donorPos && !!r.latitude && !!r.longitude}
                    routeStart={donorPos}
                    routeEnd={[r.latitude, r.longitude]}
                    markers={[
                      r.latitude && r.longitude && { lat: r.latitude, lng: r.longitude, isDestination: true, popup: { name: r.hospital } },
                      donorPos && { lat: donorPos[0], lng: donorPos[1], popup: { name: 'Your Live Location' } }
                    ].filter(Boolean)}
                  />
                </div>
              )}
            </div>
          ))}
          {requests.length === 0 && <p className="text-gray-500">No requests available</p>}
        </div>
      </div>
    </div>
  );
};

export default DonorRequests;
