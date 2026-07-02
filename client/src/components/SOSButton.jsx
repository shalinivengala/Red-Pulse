import { AlertTriangle } from 'lucide-react';

const SOSButton = ({ onClick, loading }) => (
  <button
    onClick={onClick}
    disabled={loading}
    className="fixed bottom-6 right-6 z-40 bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-lg shadow-red-600/40 animate-pulse hover:animate-none flex items-center gap-2 font-bold transition-all"
  >
    <AlertTriangle className="w-6 h-6" />
    <span className="hidden sm:inline pr-1">SOS Emergency</span>
  </button>
);

export default SOSButton;
