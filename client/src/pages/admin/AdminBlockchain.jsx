import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  LayoutDashboard, Users, FileText, BarChart3, Download, Shield, 
  Search, RefreshCw, CheckCircle2, AlertTriangle, ExternalLink, Link2
} from 'lucide-react';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/requests', label: 'Requests', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: Download },
  { to: '/admin/blockchain', label: 'Blockchain', icon: Shield },
];

const AdminBlockchain = () => {
  const [searchParams] = useSearchParams();
  const autoVerifyType = searchParams.get('verifyType');
  const autoVerifyId = searchParams.get('verifyId');

  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all'); // all, donation, request
  const [searchTerm, setSearchTerm] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [verificationResults, setVerificationResults] = useState({});

  // Details Modal / Selected state
  const [highlightedRecord, setHighlightedRecord] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const [donationsRes, requestsRes] = await Promise.all([
        api.get('/donations'),
        api.get('/requests')
      ]);

      const formattedDonations = (donationsRes.data.donations || []).map(d => ({
        id: d._id,
        type: 'donation',
        title: 'Blood Donation Record',
        actor: d.donorId?.name || 'Unknown Donor',
        detail: `${d.units} unit(s) of ${d.bloodGroup} at ${d.hospital}`,
        date: d.date,
        ledgerHash: d.ledgerHash,
        ledgerTxId: d.ledgerTxId,
        ledgerAnchoredAt: d.ledgerAnchoredAt,
        raw: d
      }));

      const formattedRequests = (requestsRes.data.requests || []).map(r => ({
        id: r._id,
        type: 'request',
        title: 'Emergency Blood Request',
        actor: r.requesterId?.name || 'Unknown Patient',
        detail: `${r.units} unit(s) of ${r.bloodGroup} for ${r.hospital} (${r.urgency})`,
        date: r.createdAt,
        ledgerHash: r.ledgerHash,
        ledgerTxId: r.ledgerTxId,
        ledgerAnchoredAt: r.ledgerAnchoredAt,
        raw: r
      }));

      const allRecords = [...formattedDonations, ...formattedRequests].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );

      setRecords(allRecords);
      setFilteredRecords(allRecords);

      // Handle direct scanner verify link
      if (autoVerifyType && autoVerifyId) {
        const found = allRecords.find(r => r.id === autoVerifyId);
        if (found) {
          setHighlightedRecord(found);
          handleVerify(found);
        } else {
          toast.error('Record from QR scan not found in listing.');
        }
      }
    } catch (err) {
      toast.error('Failed to load ledger records');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [autoVerifyType, autoVerifyId]);

  useEffect(() => {
    let result = records;
    if (filterType !== 'all') {
      result = result.filter(r => r.type === filterType);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        r => 
          r.id.toLowerCase().includes(term) ||
          r.actor.toLowerCase().includes(term) ||
          r.detail.toLowerCase().includes(term) ||
          (r.ledgerTxId && r.ledgerTxId.toLowerCase().includes(term))
      );
    }
    setFilteredRecords(result);
  }, [filterType, searchTerm, records]);

  const handleVerify = async (record) => {
    setVerifyingId(record.id);
    try {
      const endpoint = record.type === 'donation' 
        ? `/ledger/donations/${record.id}/verify`
        : `/ledger/requests/${record.id}/verify`;

      const { data } = await api.get(endpoint);
      
      setVerificationResults(prev => ({
        ...prev,
        [record.id]: {
          verified: true,
          match: data.match,
          expectedLedgerHash: data.expectedLedgerHash,
          storedLedgerHash: data.storedLedgerHash,
          chainTxId: data.chainTxId,
          error: data.error
        }
      }));

      if (data.match) {
        toast.success('Blockchain validation confirmed: Match OK!');
      } else {
        toast.error('Blockchain validation failed: Data mismatch!');
      }
    } catch (err) {
      toast.error('Verification query failed');
      setVerificationResults(prev => ({
        ...prev,
        [record.id]: {
          verified: true,
          match: false,
          error: err.response?.data?.message || err.message
        }
      }));
    } finally {
      setVerifyingId(null);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar links={sidebarLinks} title="Admin Panel" />
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-7 h-7 text-red-600 animate-pulse" /> Blockchain Ledger Monitor
          </h1>
          <button onClick={fetchRecords} className="btn-secondary flex items-center gap-1 text-xs py-1.5 px-3">
            <RefreshCw className="w-3.5 h-3.5" /> Reload Ledger
          </button>
        </div>

        {/* Highlighted verification check (Scanned QR fallback) */}
        {highlightedRecord && (
          <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 border-2 border-red-300 dark:border-red-900 rounded-xl p-5 shadow-lg relative">
            <button 
              onClick={() => setHighlightedRecord(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 font-bold"
            >
              ✕
            </button>
            <h2 className="text-lg font-bold text-red-800 dark:text-red-400 flex items-center gap-2 mb-2">
              <Link2 className="w-5 h-5" /> Scanned Certificate Verification Link Detected
            </h2>
            <div className="grid md:grid-cols-3 gap-4 items-center mt-3">
              <div className="md:col-span-2 text-sm text-gray-700 dark:text-gray-300">
                <p><strong>Record ID:</strong> {highlightedRecord.id}</p>
                <p><strong>Actor:</strong> {highlightedRecord.actor}</p>
                <p><strong>Details:</strong> {highlightedRecord.detail}</p>
                <p><strong>Tx Hash:</strong> <span className="font-mono text-xs">{highlightedRecord.ledgerTxId || 'N/A'}</span></p>
              </div>
              <div className="text-center md:text-right">
                {verificationResults[highlightedRecord.id] ? (
                  <div className="flex flex-col items-center md:items-end">
                    {verificationResults[highlightedRecord.id].match ? (
                      <span className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 dark:bg-green-950/20 px-3 py-1.5 rounded-lg border border-green-300">
                        <CheckCircle2 className="w-4 h-4" /> VERIFIED MATCH
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 font-bold text-sm bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-300">
                        <AlertTriangle className="w-4 h-4" /> INVALID RECORD
                      </span>
                    )}
                  </div>
                ) : (
                  <button 
                    onClick={() => handleVerify(highlightedRecord)}
                    disabled={verifyingId === highlightedRecord.id}
                    className="btn-primary"
                  >
                    {verifyingId === highlightedRecord.id ? 'Verifying...' : 'Verify Now'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Metrics */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="card bg-gradient-to-br from-gray-50 to-red-50/20 dark:from-gray-800 dark:to-red-950/5">
            <h3 className="text-sm font-semibold text-gray-500">Total Ledgers Anchored</h3>
            <p className="text-3xl font-black text-gray-800 dark:text-white mt-1">
              {records.filter(r => r.ledgerHash).length}
            </p>
          </div>
          <div className="card bg-gradient-to-br from-gray-50 to-green-50/20 dark:from-gray-800 dark:to-green-950/5">
            <h3 className="text-sm font-semibold text-gray-500">TAMPER FREE STATUS</h3>
            {(() => {
              const verified = Object.values(verificationResults);
              if (verified.length === 0) {
                return <p className="text-xl font-black text-gray-400 mt-1">Not Checked Yet</p>;
              }
              const passed = verified.filter(v => v.match).length;
              const allPass = passed === verified.length;
              return (
                <p className={`text-3xl font-black mt-1 ${allPass ? 'text-green-600' : 'text-red-600'}`}>
                  {passed}/{verified.length} OK
                </p>
              );
            })()}
          </div>
          <div className="card bg-gradient-to-br from-gray-50 to-blue-50/20 dark:from-gray-800 dark:to-blue-950/5">
            <h3 className="text-sm font-semibold text-gray-500">Anchored Requests</h3>
            <p className="text-3xl font-black text-blue-600 mt-1">
              {records.filter(r => r.type === 'request' && r.ledgerHash).length}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700">
          <div className="flex gap-2 w-full sm:w-auto">
            {['all', 'donation', 'request'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition ${
                  filterType === t 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}
              >
                {t}s
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Actor, Tx ID, or details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-9 pr-4 py-1.5 text-sm"
            />
          </div>
        </div>

        {/* Ledger Entries Table */}
        <div className="card p-0 overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-800 text-xs font-bold text-gray-500 uppercase">
                  <th className="p-4">Type</th>
                  <th className="p-4">Entity & Actor</th>
                  <th className="p-4">Record Hash Info</th>
                  <th className="p-4">Tx Hash & Explorer</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {filteredRecords.map((r) => {
                  const result = verificationResults[r.id];
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                      <td className="p-4">
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                          r.type === 'donation'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                        }`}>
                          {r.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900 dark:text-white">{r.actor}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{r.detail}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{new Date(r.date).toLocaleString()}</p>
                      </td>
                      <td className="p-4 font-mono text-[10px] max-w-[200px] truncate text-gray-600 dark:text-gray-400">
                        {r.ledgerHash ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-[9px] text-red-500">ANCHORED</span>
                            <span>{r.ledgerHash}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Not Anchored</span>
                        )}
                      </td>
                      <td className="p-4 max-w-[220px]">
                        {r.ledgerTxId ? (
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-[10px] truncate text-gray-500 dark:text-gray-400">
                              {r.ledgerTxId}
                            </span>
                            <a 
                              href={`https://sepolia.etherscan.io/tx/${r.ledgerTxId}`} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-[9px] text-red-600 font-bold hover:underline flex items-center gap-0.5 w-max"
                            >
                              Sepolia Explorer <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-xs">Simulated Local Check Only</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-2 justify-end items-center">
                          {result ? (
                            <div className="flex items-center gap-1.5">
                              {result.match ? (
                                <span className="flex items-center gap-1 text-xs text-green-600 font-bold bg-green-50 dark:bg-green-950/20 py-1 px-2 rounded border border-green-200">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> VALID
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-xs text-red-600 font-bold bg-red-50 dark:bg-red-950/20 py-1 px-2 rounded border border-red-200">
                                  <AlertTriangle className="w-3.5 h-3.5" /> MISMATCH
                                </span>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => handleVerify(r)}
                              disabled={verifyingId === r.id}
                              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-1.5 px-3.5 rounded text-xs transition shadow hover:shadow-md"
                            >
                              {verifyingId === r.id ? 'Verifying...' : 'Verify Hash'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">
                      No blockchain ledger records found matching search filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBlockchain;
