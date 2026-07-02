import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BLOOD_GROUPS, URGENCY_LEVELS, formatDate, getStatusColor } from '../../utils/constants';
import {
  LayoutDashboard, ClipboardList, Package, User,
  CheckCircle2, Download, X, Phone, Droplets, Award
} from 'lucide-react';

const sidebarLinks = [
  { to: '/hospital/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/hospital/profile', label: 'Hospital Profile', icon: User },
  { to: '/hospital/requirements', label: 'Blood Requirements', icon: ClipboardList },
  { to: '/hospital/inventory', label: 'Inventory', icon: Package },
];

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
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-start mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Donation Complete!</h2>
              <p className="text-xs text-gray-500">Certificate generated & anchored on blockchain</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mb-5">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Certificate ID</span>
              <span className="font-mono font-semibold text-primary-600 text-xs">{donation.certificateId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Blood Group</span>
              <span className="font-semibold">{donation.bloodGroup}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Units</span>
              <span className="font-semibold">{donation.units}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Hospital</span>
              <span className="font-semibold">{donation.hospital}</span>
            </div>
          </div>

          {donation.ledgerTxId && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3">
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">⛓ Blockchain Transaction</p>
              <p className="font-mono text-xs text-blue-800 dark:text-blue-300 break-all">{donation.ledgerTxId}</p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={downloadCert} className="flex-1 btn-primary flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Download Certificate
          </button>
          <button onClick={onClose} className="btn-secondary px-4">Close</button>
        </div>
      </div>
    </div>
  );
};

const BloodRequirements = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [markingDone, setMarkingDone] = useState({});
  const [certificate, setCertificate] = useState(null);
  const [form, setForm] = useState({
    bloodGroup: 'O+', units: 2, hospital: '', location: '', urgency: 'medium',
    requiredDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const load = () => api.get('/requests').then(({ data }) => setRequests(data.requests || [])).finally(() => setLoading(false));
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', { ...form, requiredDate: new Date(form.requiredDate) });
      toast.success('Requirement created');
      setShowForm(false);
      load();
    } catch {
      toast.error('Failed');
    }
  };

  const verifyRequest = async (id, status) => {
    await api.put(`/requests/${id}`, { status });
    toast.success(`Request ${status}`);
    load();
  };

  const handleMarkDone = async (r) => {
    if (!r.acceptedBy) return toast.error('No donor assigned yet');
    setMarkingDone((prev) => ({ ...prev, [r._id]: true }));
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
      toast.success('Donation recorded! Certificate generated 🎉');
      setCertificate(data.donation);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record donation');
    } finally {
      setMarkingDone((prev) => ({ ...prev, [r._id]: false }));
    }
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <>
      {certificate && <CertificateModal donation={certificate} onClose={() => setCertificate(null)} />}
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar links={sidebarLinks} title="Hospital Panel" />
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Blood Requirements</h1>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">New Requirement</button>
          </div>

          {showForm && (
            <form onSubmit={handleCreate} className="card mb-6 grid sm:grid-cols-2 gap-4">
              <div><label className="label">Blood Group</label><select className="input-field" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></div>
              <div><label className="label">Units</label><input type="number" className="input-field" value={form.units} onChange={(e) => setForm({ ...form, units: +e.target.value })} /></div>
              <div><label className="label">Hospital</label><input className="input-field" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} required /></div>
              <div><label className="label">Location</label><input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></div>
              <div><label className="label">Urgency</label><select className="input-field" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>{URGENCY_LEVELS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</select></div>
              <div><label className="label">Required Date</label><input type="date" className="input-field" value={form.requiredDate} onChange={(e) => setForm({ ...form, requiredDate: e.target.value })} /></div>
              <div className="sm:col-span-2"><button type="submit" className="btn-primary">Create</button></div>
            </form>
          )}

          <div className="space-y-4">
            {requests.map((r) => (
              <div key={r._id} className="card">
                <div className="flex flex-wrap justify-between gap-4 mb-2">
                  <div>
                    <p className="font-semibold">{r.bloodGroup} — {r.units} units</p>
                    <p className="text-sm text-gray-500">{r.hospital} • {formatDate(r.requiredDate)}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${getStatusColor(r.status)}`}>{r.status}</span>
                  </div>
                  <div className="flex gap-2 flex-wrap items-start">
                    {r.status === 'pending' && (
                      <button onClick={() => verifyRequest(r._id, 'notified')} className="btn-primary text-sm">Verify & Notify</button>
                    )}
                    {r.status === 'accepted' && (
                      <button
                        onClick={() => handleMarkDone(r)}
                        disabled={markingDone[r._id]}
                        className="btn-primary flex items-center gap-1 text-sm bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {markingDone[r._id] ? 'Recording...' : 'Mark Donation Done'}
                      </button>
                    )}
                    {r.status === 'completed' && (
                      <span className="flex items-center gap-1 text-sm text-green-600 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Donation Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Donor Contact Info when accepted */}
                {r.acceptedBy && (r.status === 'accepted' || r.status === 'completed') && (
                  <div className="mt-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default BloodRequirements;
