import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import MapView from '../../components/MapView';
import BlockchainCertificateBadge from '../../components/BlockchainCertificateBadge';
import { getSocket } from '../../services/socket';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusColor } from '../../utils/constants';
import {
  LayoutDashboard, Search, AlertCircle, FileText, Trash2,
  Sparkles, User, MapPin, CheckCircle2, Download, X, Phone,
  Droplets, Award, ShieldCheck, Clock, AlertTriangle
} from 'lucide-react';

const sidebarLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/profile', label: 'My Profile', icon: User },
  { to: '/patient/search', label: 'Search Donors', icon: Search },
  { to: '/patient/emergency', label: 'Emergency Request', icon: AlertCircle },
  { to: '/patient/requests', label: 'My Requests', icon: FileText },
];

// ---------------------------------------------------------------------------
// Certificate Modal — shows after verification, with full blockchain data
// ---------------------------------------------------------------------------
const CertificateModal = ({ donation, onClose }) => {
  const downloadCert = async () => {
    try {
      const { data } = await api.get(`/donations/${donation._id}/certificate`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `certificate-${donation.certificateId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to download certificate');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-5 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Donation Verified! 🎉</h2>
              <p className="text-sm text-green-100">Certificate generated &amp; anchored on blockchain</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Donation details */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Certificate ID</span>
              <span className="font-mono font-semibold text-primary-600 text-xs">{donation.certificateId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Blood Group</span>
              <span className="font-semibold text-red-600">{donation.bloodGroup}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Units Donated</span>
              <span className="font-semibold">{donation.units}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Hospital</span>
              <span className="font-semibold">{donation.hospital}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Verification</span>
              <span className="flex items-center gap-1 text-green-600 font-semibold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            </div>
          </div>

          {/* Blockchain section */}
          <BlockchainCertificateBadge
            blockchainData={donation.blockchainData}
            ledgerTxId={donation.ledgerTxId}
            ledgerHash={donation.ledgerHash}
            ledgerAnchoredAt={donation.ledgerAnchoredAt}
            certificateId={donation.certificateId}
            donationId={donation._id}
          />
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t dark:border-gray-700">
          <button
            onClick={downloadCert}
            className="flex-1 btn-primary flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Certificate PDF
          </button>
          <button onClick={onClose} className="btn-secondary px-4">Close</button>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [recommendations, setRecommendations] = useState({});
  // donationsByRequest: { [requestId]: donation }
  const [donationsByRequest, setDonationsByRequest] = useState({});
  const [loading, setLoading] = useState(true);
  const [trackingRequestId, setTrackingRequestId] = useState(null);
  const [donorLocations, setDonorLocations] = useState({});
  // busy state per request id for confirm/verify buttons
  const [busy, setBusy] = useState({});
  const [certificate, setCertificate] = useState(null);

  // ----- Socket tracking -----
  useEffect(() => {
    if (!trackingRequestId) return;
    const socket = getSocket();
    socket.emit('join_request', trackingRequestId);
    const handleLocationUpdate = ({ requestId, latitude, longitude }) => {
      if (requestId === trackingRequestId) {
        setDonorLocations((prev) => ({ ...prev, [requestId]: [latitude, longitude] }));
      }
    };
    socket.on('location_updated', handleLocationUpdate);
    return () => { socket.off('location_updated', handleLocationUpdate); };
  }, [trackingRequestId]);

  // ----- Loaders -----
  const loadRequests = () =>
    api.get('/requests').then(({ data }) => setRequests(data.requests || []));

  const loadDonations = async () => {
    try {
      const { data } = await api.get('/donations');
      const map = {};
      (data.donations || []).forEach((d) => {
        if (d.requestId) {
          const rid = d.requestId._id || d.requestId;
          map[rid] = d;
        }
      });
      setDonationsByRequest(map);
    } catch {/* ignore */}
  };

  const load = async () => {
    setLoading(true);
    await Promise.all([loadRequests(), loadDonations()]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // ----- Actions -----
  const getAIRecommendations = async (id) => {
    try {
      const { data } = await api.get(`/ai/recommend-donors?requestId=${id}`);
      setRecommendations({ ...recommendations, [id]: data.recommendations });
    } catch {
      toast.error('Failed to get recommendations');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Cancel this request?')) return;
    await api.delete(`/requests/${id}`);
    toast.success('Request cancelled');
    load();
  };

  /** Step 1: patient confirms donation took place → creates pending Donation */
  const handleConfirmDonation = async (r) => {
    if (!r.acceptedBy) return toast.error('No donor assigned yet');
    setBusy((p) => ({ ...p, [r._id]: 'confirming' }));
    try {
      const { data } = await api.post('/donations', {
        donorId: r.acceptedBy._id || r.acceptedBy,
        recipientId: r.requesterId?._id || r.requesterId,
        requestId: r._id,
        bloodGroup: r.bloodGroup,
        units: r.units,
        hospital: r.hospital,
        date: new Date(),
      });
      toast.success('Donation recorded! Now click "Verify & Complete" to finalize.');
      await loadDonations();
      await loadRequests();
      // update donation map immediately
      setDonationsByRequest((prev) => ({ ...prev, [r._id]: data.donation }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record donation');
    } finally {
      setBusy((p) => ({ ...p, [r._id]: null }));
    }
  };

  /** Step 2: patient verifies donation → increments count, anchors blockchain, generates cert */
  const handleVerifyDonation = async (r, donation) => {
    setBusy((p) => ({ ...p, [r._id]: 'verifying' }));
    try {
      const { data } = await api.put(`/donations/${donation._id}/verify`);
      toast.success('✅ Donation verified! Certificate anchored on blockchain 🎉');
      setCertificate(data.donation);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setBusy((p) => ({ ...p, [r._id]: null }));
    }
  };

  /** Open certificate modal for a completed request */
  const handleViewCertificate = async (r) => {
    try {
      const donation = donationsByRequest[r._id];
      if (donation) {
        const { data } = await api.get(`/donations/${donation._id}`);
        setCertificate(data.donation);
      }
    } catch {
      toast.error('Could not load certificate');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <>
      {certificate && <CertificateModal donation={certificate} onClose={() => setCertificate(null)} />}
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar links={sidebarLinks} title="Patient Panel" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-6">My Requests</h1>
          <div className="space-y-4">
            {requests.map((r) => {
              const donationForRequest = donationsByRequest[r._id];
              const isPendingDonation = donationForRequest?.verificationStatus === 'pending';
              const isVerifiedDonation = donationForRequest?.verificationStatus === 'verified';

              return (
                <div key={r._id} className="card">
                  <div className="flex flex-wrap justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-primary-600">{r.bloodGroup}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
                        {r.isSOS && <span className="px-2 py-0.5 bg-red-600 text-white text-xs rounded-full">SOS</span>}
                        {isVerifiedDonation && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-semibold">
                            <ShieldCheck className="w-3 h-3" /> Blockchain Verified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{r.units} units • {r.hospital} • {formatDate(r.requiredDate)}</p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 flex-wrap">
                      {/* Track donor */}
                      {r.status === 'accepted' && (
                        <button
                          onClick={() => setTrackingRequestId(trackingRequestId === r._id ? null : r._id)}
                          className="btn-primary flex items-center gap-1 text-sm bg-green-600 hover:bg-green-700 hover:shadow-[0_0_20px_rgba(34,197,94,0.45)]"
                        >
                          <MapPin className="w-4 h-4" /> {trackingRequestId === r._id ? 'Stop Tracking' : 'Track Donor'}
                        </button>
                      )}

                      {/* ── STEP 1: Confirm Donation Occurred ── */}
                      {r.status === 'accepted' && !donationForRequest && (
                        <button
                          onClick={() => handleConfirmDonation(r)}
                          disabled={busy[r._id] === 'confirming'}
                          className="btn-primary flex items-center gap-1.5 text-sm bg-amber-500 hover:bg-amber-600 disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {busy[r._id] === 'confirming' ? 'Recording…' : 'Confirm Donation Occurred'}
                        </button>
                      )}

                      {/* ── STEP 2: Verify & Complete ── */}
                      {r.status === 'accepted' && isPendingDonation && (
                        <div className="flex flex-col gap-1 items-end">
                          <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            Awaiting your verification
                          </div>
                          <button
                            onClick={() => handleVerifyDonation(r, donationForRequest)}
                            disabled={busy[r._id] === 'verifying'}
                            className="btn-primary flex items-center gap-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 hover:shadow-[0_0_20px_rgba(52,211,153,0.5)] disabled:opacity-60 animate-pulse"
                            style={{ animationDuration: '2s' }}
                          >
                            <ShieldCheck className="w-4 h-4" />
                            {busy[r._id] === 'verifying' ? 'Verifying…' : '✓ Verify & Complete'}
                          </button>
                        </div>
                      )}

                      {/* Completed — view certificate */}
                      {(r.status === 'completed' || isVerifiedDonation) && (
                        <button
                          onClick={() => handleViewCertificate(r)}
                          className="btn-secondary flex items-center gap-1.5 text-sm"
                        >
                          <Award className="w-4 h-4 text-amber-500" />
                          View Certificate
                        </button>
                      )}

                      {/* AI Recommendations */}
                      <button onClick={() => getAIRecommendations(r._id)} className="btn-secondary flex items-center gap-1 text-sm">
                        <Sparkles className="w-4 h-4" /> AI Match
                      </button>

                      {/* Cancel */}
                      {r.status === 'pending' && (
                        <button onClick={() => handleDelete(r._id)} className="btn-danger flex items-center gap-1 text-sm">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Pending donation notice */}
                  {isPendingDonation && (
                    <div className="mt-2 mb-3 flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                      <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold text-amber-700 dark:text-amber-400">Donation recorded — awaiting your verification</p>
                        <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
                          Certificate ID: <code className="font-mono">{donationForRequest.certificateId}</code> — Click "Verify &amp; Complete" to finalize and anchor on blockchain.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Donor Contact Info — shown when accepted */}
                  {r.acceptedBy && (r.status === 'accepted' || r.status === 'completed') && (
                    <div className="mt-3 mb-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                      <p className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wide mb-2">
                        ✓ Donor Assigned
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                          <User className="w-4 h-4 text-green-600" />
                          <span className="font-semibold">{r.acceptedBy.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                          <Phone className="w-4 h-4 text-green-600" />
                          <a href={`tel:${r.acceptedBy.phone}`} className="font-semibold text-primary-600 hover:underline">
                            {r.acceptedBy.phone}
                          </a>
                        </span>
                        <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                          <Droplets className="w-4 h-4 text-red-500" />
                          <span className="font-semibold text-red-600">{r.acceptedBy.bloodGroup}</span>
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Live Tracking Map */}
                  {trackingRequestId === r._id && (
                    <div className="mt-4 pt-4 border-t dark:border-gray-800 space-y-3">
                      <div className="text-sm font-semibold flex items-center gap-1.5 text-rose-600 dark:text-red-400">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                        </span>
                        Live Tracking Donor: {donorLocations[r._id] ? 'On the way' : 'Waiting for donor location...'}
                      </div>
                      <MapView
                        center={donorLocations[r._id] || [r.latitude || 17.385, r.longitude || 78.4867]}
                        zoom={14}
                        height="320px"
                        showRoute={!!donorLocations[r._id] && !!r.latitude && !!r.longitude}
                        routeStart={donorLocations[r._id]}
                        routeEnd={[r.latitude, r.longitude]}
                        markers={[
                          r.latitude && r.longitude && { lat: r.latitude, lng: r.longitude, isDestination: true, popup: { name: r.hospital } },
                          donorLocations[r._id] && { lat: donorLocations[r._id][0], lng: donorLocations[r._id][1], popup: { name: r.acceptedBy?.name || 'Donor' } }
                        ].filter(Boolean)}
                      />
                    </div>
                  )}

                  {/* AI Recommendations */}
                  {recommendations[r._id] && (
                    <div className="mt-3 pt-3 border-t dark:border-gray-800">
                      <p className="text-sm font-medium mb-2">AI Recommended Donors:</p>
                      {recommendations[r._id].slice(0, 3).map((d) => (
                        <div key={d.donorId} className="text-sm py-1 flex justify-between">
                          <span>{d.name} ({d.bloodGroup}) — Score: {d.score}</span>
                          <span>{d.distance != null ? `${d.distance} km` : 'N/A'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {requests.length === 0 && <p className="text-gray-500">No requests yet</p>}
          </div>
        </div>
      </div>
    </>
  );
};

export default MyRequests;
