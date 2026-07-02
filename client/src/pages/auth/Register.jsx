import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../../store/authSlice';
import { BLOOD_GROUPS, ROLES, getDashboardPath } from '../../utils/constants';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/LoadingSpinner';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', role: 'donor',
    city: '', bloodGroup: 'O+', age: 25, gender: 'male',
    hospitalName: '', organizationName: '',
    latitude: 17.385, longitude: 78.4867,
    weight: 60, hemoglobinLevel: 14, lastDonationDate: '',
    surgeryLast6Months: false, infectiousDiseases: false, onMedication: false, recentTransfusion: false,
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));

          // Reverse-geocode to prefill the city field using Nominatim
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
            .then((res) => res.json())
            .then((data) => {
              const cityVal = data.address?.city || data.address?.town || data.address?.village || data.address?.state_district || '';
              if (cityVal) {
                setForm((prev) => ({ ...prev, city: cityVal }));
              }
            })
            .catch((err) => console.log('Reverse geocoding error:', err));
        },
        (err) => {
          console.warn('Geolocation access denied, using default coordinates:', err.message);
        }
      );
    }
  }, []);

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()); }
  }, [error, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(registerUser(form));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Registration successful!');
      navigate(getDashboardPath(result.payload.user.role));
    }
  };

  const update = (field, value) => setForm({ ...form, [field]: value });

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-xl">
        <h1 className="text-2xl font-bold mb-1">Create Account</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">Join the blood donation community</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Full Name</label>
              <input className="input-field" value={form.name} onChange={(e) => update('name', e.target.value)} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" value={form.email} onChange={(e) => update('email', e.target.value)} required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" value={form.phone} onChange={(e) => update('phone', e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input-field" value={form.password} onChange={(e) => update('password', e.target.value)} required minLength={6} />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input-field" value={form.role} onChange={(e) => update('role', e.target.value)}>
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input className="input-field" value={form.city} onChange={(e) => update('city', e.target.value)} />
            </div>

            {form.role === 'donor' && (
              <>
                <div>
                  <label className="label">Blood Group</label>
                  <select className="input-field" value={form.bloodGroup} onChange={(e) => update('bloodGroup', e.target.value)}>
                    {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Age (18-60)</label>
                  <input type="number" className="input-field" value={form.age} onChange={(e) => update('age', +e.target.value)} min={18} max={60} required />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input-field" value={form.gender} onChange={(e) => update('gender', e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input type="number" className="input-field" value={form.weight || ''} placeholder="e.g. 60" onChange={(e) => update('weight', +e.target.value)} min={30} max={150} required />
                </div>
                <div>
                  <label className="label">Hemoglobin Level (g/dl)</label>
                  <input type="number" step="0.1" className="input-field" value={form.hemoglobinLevel || ''} placeholder="e.g. 13.5" onChange={(e) => update('hemoglobinLevel', +e.target.value)} min={5} max={25} required />
                </div>
                <div>
                  <label className="label">Last Donation Date</label>
                  <input type="date" className="input-field" value={form.lastDonationDate || ''} onChange={(e) => update('lastDonationDate', e.target.value)} />
                </div>
                <div className="sm:col-span-2 space-y-2 mt-2 border-t pt-4 border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300">Eligibility Questionnaire</h3>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.surgeryLast6Months} onChange={(e) => update('surgeryLast6Months', e.target.checked)} />
                      <span>Have you undergone major surgery in the last 6 months?</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.infectiousDiseases} onChange={(e) => update('infectiousDiseases', e.target.checked)} />
                      <span>Do you have any infectious diseases (Hepatitis, HIV, etc.)?</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.onMedication} onChange={(e) => update('onMedication', e.target.checked)} />
                      <span>Are you currently on blood-thinning medications?</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" checked={!!form.recentTransfusion} onChange={(e) => update('recentTransfusion', e.target.checked)} />
                      <span>Have you recently received a blood transfusion?</span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {form.role === 'hospital' && (
              <div className="sm:col-span-2">
                <label className="label">Hospital Name</label>
                <input className="input-field" value={form.hospitalName} onChange={(e) => update('hospitalName', e.target.value)} />
              </div>
            )}

            {form.role === 'bloodbank' && (
              <div className="sm:col-span-2">
                <label className="label">Organization Name</label>
                <input className="input-field" value={form.organizationName} onChange={(e) => update('organizationName', e.target.value)} />
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-gray-600 dark:text-gray-400">
          Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
