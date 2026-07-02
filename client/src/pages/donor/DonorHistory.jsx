import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import BlockchainCertificateBadge from '../../components/BlockchainCertificateBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/constants';
import { LayoutDashboard, User, Clock, Heart, Bell, Download, ShieldCheck, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

const sidebarLinks = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/availability', label: 'Availability', icon: Clock },
  { to: '/donor/requests', label: 'Requests', icon: Bell },
  { to: '/donor/history', label: 'Donation History', icon: Heart },
];

const DonorHistory = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedChain, setExpandedChain] = useState(null);

  useEffect(() => {
    api.get('/donations').then(({ data }) => setDonations(data.donations || [])).finally(() => setLoading(false));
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

  const verified = donations.filter((d) => d.verificationStatus === 'verified');
  const pending = donations.filter((d) => d.verificationStatus === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Donor Panel" />
      <div className="flex-1">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Donation History</h1>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span className="flex items-center gap-1 text-green-600 font-medium">
              <ShieldCheck className="w-4 h-4" /> {verified.length} verified
            </span>
            {pending.length > 0 && (
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <Clock className="w-4 h-4" /> {pending.length} pending
              </span>
            )}
          </div>
        </div>

        {donations.length === 0 ? (
          <p className="text-gray-500">No donations recorded yet</p>
        ) : (
          <div className="space-y-3">
            {donations.map((d) => {
              const isVerified = d.verificationStatus === 'verified';
              const isPending = d.verificationStatus === 'pending';

              return (
                <div key={d._id} className="card p-0 overflow-hidden">
                  <div className="flex items-start justify-between p-4 gap-4">
                    {/* Left: donation info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-primary-600">{d.bloodGroup}</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{d.units} unit(s)</span>
                        {isVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full font-semibold">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs rounded-full font-semibold">
                            <Clock className="w-3 h-3" /> Awaiting Verification
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{d.hospital} • {formatDate(d.date)}</p>
                      {d.certificateId && (
                        <p className="text-xs text-gray-400 font-mono mt-0.5">
                          {isVerified ? '🏅 ' : ''}{d.certificateId}
                        </p>
                      )}
                      {isVerified && d.verifiedAt && (
                        <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">
                          Verified on {formatDate(d.verifiedAt)}
                        </p>
                      )}
                    </div>

                    {/* Right: actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isVerified && (
                        <>
                          <button
                            onClick={() => downloadCert(d._id, d.certificateId)}
                            className="btn-secondary flex items-center gap-1 text-xs py-1.5 px-2.5"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button
                            onClick={() => setExpandedChain(expandedChain === d._id ? null : d._id)}
                            className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-700 rounded-lg px-2.5 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          >
                            ⛓ Chain
                            {expandedChain === d._id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </>
                      )}
                      {isPending && (
                        <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                          <AlertCircle className="w-4 h-4" />
                          Awaiting patient
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expandable blockchain data */}
                  {expandedChain === d._id && isVerified && (
                    <div className="px-4 pb-4 pt-0 border-t dark:border-gray-700">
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonorHistory;
