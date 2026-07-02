import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EmergencySOSButton from './components/EmergencySOSButton';
import api from './services/api';
import toast from 'react-hot-toast';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import FeaturesShowcase from './pages/public/FeaturesShowcase';
import BloodGroups from './pages/public/BloodGroups';

// Feature Pages
import DonorEligibilityForm from './components/DonorEligibilityForm';
import BloodCompatibilityChecker from './components/BloodCompatibilityChecker';
import AIDonorRecommendations from './components/AIDonorRecommendations';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';

import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorAvailability from './pages/donor/DonorAvailability';
import DonorRequests from './pages/donor/DonorRequests';
import DonorHistory from './pages/donor/DonorHistory';

import PatientDashboard from './pages/patient/PatientDashboard';
import PatientProfile from './pages/patient/PatientProfile';
import SearchDonors from './pages/patient/SearchDonors';
import EmergencyRequest from './pages/patient/EmergencyRequest';
import MyRequests from './pages/patient/MyRequests';

import HospitalDashboard from './pages/hospital/HospitalDashboard';
import HospitalProfile from './pages/hospital/HospitalProfile';
import BloodRequirements from './pages/hospital/BloodRequirements';
import HospitalInventory from './pages/hospital/HospitalInventory';

import BloodBankDashboard from './pages/bloodbank/BloodBankDashboard';
import BloodBankProfile from './pages/bloodbank/BloodBankProfile';
import InventoryManagement from './pages/bloodbank/InventoryManagement';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRequests from './pages/admin/AdminRequests';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminReports from './pages/admin/AdminReports';
import AdminBlockchain from './pages/admin/AdminBlockchain';

const App = () => {
  const handleSOS = async (data) => {
    try {
      // Get location, then POST to backend
      const postSOS = async (lat, lng) => {
        await api.post('/requests', {
          bloodGroup: data.bloodGroup || 'O+',
          units: data.units || 2,
          hospital: data.hospital || 'Emergency SOS',
          location: data.location || 'SOS Location',
          latitude: lat,
          longitude: lng,
          urgency: 'critical',
          requiredDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
          contactPhone: data.phone || '',
          notes: data.notes || 'SOS Emergency — immediate help needed',
          isSOS: true,
        });
        toast.success('🚨 SOS Alert sent! Nearby donors are being notified.');
      };

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => postSOS(pos.coords.latitude, pos.coords.longitude),
          () => postSOS(null, null)
        );
      } else {
        await postSOS(null, null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'SOS failed — please call emergency services');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/blood-groups" element={<BloodGroups />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/features" element={<FeaturesShowcase />} />

          {/* AI & Feature Routes */}
          <Route path="/eligibility-check" element={<DonorEligibilityForm />} />
          <Route path="/blood-compatibility" element={<BloodCompatibilityChecker />} />
          <Route path="/ai-donor-match" element={<AIDonorRecommendations />} />

          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />

          <Route path="/donor/dashboard" element={<ProtectedRoute roles={['donor']}><DonorDashboard /></ProtectedRoute>} />
          <Route path="/donor/profile" element={<ProtectedRoute roles={['donor']}><DonorProfile /></ProtectedRoute>} />
          <Route path="/donor/availability" element={<ProtectedRoute roles={['donor']}><DonorAvailability /></ProtectedRoute>} />
          <Route path="/donor/requests" element={<ProtectedRoute roles={['donor']}><DonorRequests /></ProtectedRoute>} />
          <Route path="/donor/history" element={<ProtectedRoute roles={['donor']}><DonorHistory /></ProtectedRoute>} />

          <Route path="/patient/dashboard" element={<ProtectedRoute roles={['patient']}><PatientDashboard /></ProtectedRoute>} />
          <Route path="/patient/profile" element={<ProtectedRoute roles={['patient']}><PatientProfile /></ProtectedRoute>} />
          <Route path="/patient/search" element={<ProtectedRoute roles={['patient']}><SearchDonors /></ProtectedRoute>} />
          <Route path="/patient/emergency" element={<ProtectedRoute roles={['patient']}><EmergencyRequest /></ProtectedRoute>} />
          <Route path="/patient/requests" element={<ProtectedRoute roles={['patient']}><MyRequests /></ProtectedRoute>} />

          <Route path="/hospital/dashboard" element={<ProtectedRoute roles={['hospital']}><HospitalDashboard /></ProtectedRoute>} />
          <Route path="/hospital/profile" element={<ProtectedRoute roles={['hospital']}><HospitalProfile /></ProtectedRoute>} />
          <Route path="/hospital/requirements" element={<ProtectedRoute roles={['hospital']}><BloodRequirements /></ProtectedRoute>} />
          <Route path="/hospital/inventory" element={<ProtectedRoute roles={['hospital']}><HospitalInventory /></ProtectedRoute>} />

          <Route path="/bloodbank/dashboard" element={<ProtectedRoute roles={['bloodbank']}><BloodBankDashboard /></ProtectedRoute>} />
          <Route path="/bloodbank/profile" element={<ProtectedRoute roles={['bloodbank']}><BloodBankProfile /></ProtectedRoute>} />
          <Route path="/bloodbank/inventory" element={<ProtectedRoute roles={['bloodbank']}><InventoryManagement /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/requests" element={<ProtectedRoute roles={['admin']}><AdminRequests /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><AdminAnalytics /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/blockchain" element={<ProtectedRoute roles={['admin']}><AdminBlockchain /></ProtectedRoute>} />
        </Routes>
        <EmergencySOSButton onSubmit={handleSOS} />
      </main>
      <Footer />
    </div>
  );
};

export default App;
