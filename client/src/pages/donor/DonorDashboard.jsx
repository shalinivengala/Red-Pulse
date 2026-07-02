import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import BlockchainCertificateBadge from '../../components/BlockchainCertificateBadge';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { LayoutDashboard, User, Clock, Heart, Bell, Download, Award, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDate, getStatusColor } from '../../utils/constants';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/availability', label: 'Availability', icon: Clock },
  { to: '/donor/requests', label: 'Requests', icon: Bell },
  { to: '/donor/history', label: 'Donation History', icon: Heart },
];

const DonorDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [donorProfile, setDonorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedCert, setExpandedCert] = useState(null);
  // Track real-time donation count from socket events
  const [liveCount, setLiveCount] = useState(null);

  const load = async () => {
    try {
      const [reqRes, donRes, profileRes] = await Promise.all([
        api.get('/requests'),
        api.get('/donations'),
        api.get('/auth/profile'),
      ]);
      setRequests(reqRes.data.requests?.filter((r) => r.status !== 'completed') || []);
      setDonations(donRes.data.donations || []);
      setDonorProfile(profileRes.data.user?.donorProfile || null);
      // sync live count with fresh profile data
      const count = profileRes.data.user?.donorProfile?.donationCount ?? donRes.data.donations?.length ?? 0;
      setLiveCount(count);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Listen for donation_verified socket events so the count updates in real-time
  useEffect(() => {
    const socket = getSocket();
    const handleVerified = (payload) => {
      toast.success(`🎉 Your donation was verified! Certificate: ${payload.certificateId}`);
      // Increment live count immediately, then reload for full accuracy
      setLiveCount((prev) => (prev !== null ? prev + 1 : prev));
      load();
    };
    socket.on('donation_verified', handleVerified);
    return () => { socket.off('donation_verified', handleVerified); };
  }, []);

  const downloadCert = async (id, certId) => {
    try {
      const { data } = await api.get(`/donations/${id}/certificate`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `certificate-${certId || id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Certificate only available for verified donations');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  const donationCount = liveCount ?? donorProfile?.donationCount ?? donations.length;
  const isEligible = donorProfile?.eligible;
  const verifiedDonations = donations.filter((d) => d.verificationStatus === 'verified');
  const pendingDonations = donations.filter((d) => d.verificationStatus === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Donor Panel" />
      <div className="flex-1 space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Blood Group: <span className="font-semibold text-primary-600">{user?.bloodGroup}</span>
            {isEligible !== undefined && (
              <span className={`ml-3 text-xs px-2 py-0.5 rounded-full font-semibold ${isEligible ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {isEligible ? '✓ Eligible' : '✗ Not Eligible'}
              </span>
            )}
          </p>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <p className="text-sm text-gray-500">Availability</p>
            <p className="text-xl font-bold capitalize text-green-600">{user?.availability}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-500">Active Requests</p>
            <p className="text-xl font-bold">{requests.length}</p>
          </div>
          <div className="stat-card relative overflow-hidden">
            <p className="text-sm text-gray-500">Total Donations</p>
            <p className="text-xl font-bold text-primary-600 transition-all duration-500">{donationCount}</p>
            {donorProfile?.lastDonationDate && (
              <p className="text-xs text-gray-400 mt-0.5">Last: {formatDate(donorProfile.lastDonationDate)}</p>
            )}
            {pendingDonations.length > 0 && (
              <span className="absolute top-2 right-2 text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-medium">
                {pendingDonations.length} pending
              </span>
            )}
          </div>
        </div>

        {/* Pending verification notice */}
        {pendingDonations.length > 0 && (
          <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4">
            <Clock className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                {pendingDonations.length} donation{pendingDonations.length > 1 ? 's' : ''} awaiting patient verification
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
                Once verified by the patient, your donation count will increase and your certificate will be blockchain-anchored.
              </p>
            </div>
          </div>
        )}

        {/* Verified Donations & Certificates */}
        {verifiedDonations.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              My Certificates
              <span className="ml-auto text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-semibold">
                {verifiedDonations.length} verified
              </span>
            </h2>
            <div className="space-y-3">
              {verifiedDonations.slice(0, 5).map((d) => (
                <div key={d._id} className="rounded-xl border dark:border-gray-700 overflow-hidden">
                  {/* Card header */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800">
                    <div>
                      <p className="font-medium text-sm">{d.bloodGroup} — {d.units} unit(s)</p>
                      <p className="text-xs text-gray-500">{d.hospital} • {formatDate(d.date)}</p>
                      {d.certificateId && (
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{d.certificateId}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-blue-500" />
                      <button
                        onClick={() => downloadCert(d._id, d.certificateId)}
                        className="btn-secondary flex items-center gap-1 text-xs py-1 px-2"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                      <button
                        onClick={() => setExpandedCert(expandedCert === d._id ? null : d._id)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {expandedCert === d._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  {/* Expandable blockchain badge */}
                  {expandedCert === d._id && (
                    <div className="p-3 border-t dark:border-gray-700">
                      <BlockchainCertificateBadge
                        blockchainData={d.blockchainData}
                        ledgerTxId={d.ledgerTxId}
                        ledgerHash={d.ledgerHash}
                        ledgerAnchoredAt={d.ledgerAnchoredAt}
                        certificateId={d.certificateId}
                        donationId={d._id}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {verifiedDonations.length > 5 && (
              <Link to="/donor/history" className="text-primary-600 text-sm mt-4 inline-block hover:underline">
                View all certificates →
              </Link>
            )}
          </div>
        )}

        {/* Pending Requests */}
        <div className="card">
          <h2 className="font-semibold mb-4">Pending Blood Requests</h2>
          {requests.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending requests nearby</p>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 5).map((r) => (
                <div key={r._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium">{r.bloodGroup} — {r.units} units</p>
                    <p className="text-sm text-gray-500">{r.hospital} • {formatDate(r.requiredDate)}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(r.status)}`}>{r.status}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/donor/requests" className="text-primary-600 text-sm mt-4 inline-block hover:underline">View all requests →</Link>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
