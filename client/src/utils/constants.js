export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const URGENCY_LEVELS = [
  { value: 'low', label: 'Low', color: 'bg-green-500' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500' },
  { value: 'high', label: 'High', color: 'bg-orange-500' },
  { value: 'critical', label: 'Critical', color: 'bg-red-600' },
];

export const ROLES = [
  { value: 'donor', label: 'Blood Donor' },
  { value: 'patient', label: 'Patient / Requester' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'bloodbank', label: 'Blood Bank' },
];

export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    notified: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    accepted: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };
  return colors[status] || colors.pending;
};

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const getDashboardPath = (role) => {
  const paths = {
    donor: '/donor/dashboard',
    patient: '/patient/dashboard',
    hospital: '/hospital/dashboard',
    bloodbank: '/bloodbank/dashboard',
    admin: '/admin/dashboard',
  };
  return paths[role] || '/';
};

export const translations = {
  en: {
    home: 'Home',
    about: 'About',
    bloodGroups: 'Blood Groups',
    contact: 'Contact',
    login: 'Login',
    register: 'Register',
    dashboard: 'Dashboard',
    logout: 'Logout',
    searchDonors: 'Search Donors',
    emergency: 'Emergency Request',
    sos: 'SOS Emergency',
  },
  hi: {
    home: 'होम',
    about: 'हमारे बारे में',
    bloodGroups: 'रक्त समूह',
    contact: 'संपर्क',
    login: 'लॉगिन',
    register: 'रजिस्टर',
    dashboard: 'डैशबोर्ड',
    logout: 'लॉगआउट',
    searchDonors: 'दानकर्ता खोजें',
    emergency: 'आपात अनुरोध',
    sos: 'एसओएस आपातकाल',
  },
};
