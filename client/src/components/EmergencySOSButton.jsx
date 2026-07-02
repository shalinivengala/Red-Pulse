import { useState, useRef } from 'react';
import { AlertCircle, MapPin, Phone, Heart } from 'lucide-react';

const EmergencySOSButton = ({ onSubmit }) => {
  const [isActive, setIsActive] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdIntervalRef = useRef(null);

  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'O+',
    units: 1,
    urgency: 'critical',
    reason: 'Emergency',
    hospitalName: '',
    latitude: null,
    longitude: null,
  });

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  const handleMouseDown = () => {
    setIsActive(true);
    let progress = 0;

    holdIntervalRef.current = setInterval(() => {
      progress += 2;
      setHoldProgress(progress);

      if (progress >= 100) {
        clearInterval(holdIntervalRef.current);
        triggerSOS();
      }
    }, 20);
  };

  const handleMouseUp = () => {
    setIsActive(false);
    clearInterval(holdIntervalRef.current);
    setHoldProgress(0);
  };

  const getLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
        },
        (error) => console.log('Location error:', error)
      );
    }
  };

  const triggerSOS = () => {
    setIsActive(false);
    if (
      !formData.patientName ||
      !formData.bloodGroup ||
      !formData.hospitalName ||
      !formData.latitude
    ) {
      alert('Please fill all required fields and enable location');
      return;
    }

    if (onSubmit) {
      onSubmit(formData);
    }

    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  if (submitted) {
    return (
      <div className="fixed bottom-8 right-8 bg-green-500 text-white rounded-xl p-6 shadow-2xl max-w-xs animate-bounce">
        <div className="flex items-center gap-3 mb-2">
          <Heart className="w-6 h-6" />
          <h3 className="font-bold text-lg">SOS Triggered!</h3>
        </div>
        <p className="text-green-50 text-sm">
          ✅ Nearest eligible donors have been notified. Response team is on the way.
        </p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <style>{`
        @keyframes pulse-sos {
          0%, 100% {
            box-shadow: 0 0 0px rgba(220, 0, 0, 0.7);
          }
          50% {
            box-shadow: 0 0 30px rgba(220, 0, 0, 0.7);
          }
        }

        .sos-button-pulse {
          animation: pulse-sos 1.5s infinite;
        }

        .sos-emergency {
          background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .sos-shake {
          animation: shake 0.3s ease-in-out;
        }

        .expand-dialog {
          animation: expandIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes expandIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

      {/* Expanded Form Dialog */}
      {isActive && (
        <div className="expand-dialog mb-6 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl max-w-md border-4 border-red-600">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <h2 className="text-2xl font-bold text-red-600">🆘 Emergency SOS</h2>
          </div>

          <div className="space-y-4 max-h-80 overflow-y-auto">
            <div>
              <label className="label">Patient Name</label>
              <input
                type="text"
                placeholder="Enter patient name"
                className="input-field"
                value={formData.patientName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, patientName: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="label">Blood Group *</label>
              <select
                className="input-field"
                value={formData.bloodGroup}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, bloodGroup: e.target.value }))
                }
              >
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Units Required</label>
              <input
                type="number"
                min="1"
                max="10"
                className="input-field"
                value={formData.units}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, units: parseInt(e.target.value) }))
                }
              />
            </div>

            <div>
              <label className="label">Hospital Name</label>
              <input
                type="text"
                placeholder="Hospital name"
                className="input-field"
                value={formData.hospitalName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, hospitalName: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="label">Reason</label>
              <select
                className="input-field"
                value={formData.reason}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reason: e.target.value }))
                }
              >
                <option value="Emergency">Emergency</option>
                <option value="Surgery">Surgery</option>
                <option value="Treatment">Treatment</option>
                <option value="Accident">Accident</option>
              </select>
            </div>

            <button
              onClick={getLocation}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              {formData.latitude ? '✓ Location Set' : 'Get Location'}
            </button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
            Hold the button below to trigger SOS
          </div>
        </div>
      )}

      {/* SOS Button */}
      <button
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        className={`sos-button-pulse sos-emergency relative w-20 h-20 rounded-full text-white font-bold text-2xl shadow-2xl transition-all ${
          isActive ? 'sos-shake scale-110' : 'hover:scale-105'
        }`}
      >
        {/* Progress ring */}
        <svg
          className="absolute inset-0 w-full h-full transform -rotate-90"
          style={{
            opacity: holdProgress > 0 ? 1 : 0,
            transition: 'opacity 0.2s',
          }}
        >
          <circle
            cx="40"
            cy="40"
            r="35"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="3"
          />
          <circle
            cx="40"
            cy="40"
            r="35"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeDasharray={`${(holdProgress / 100) * 220} 220`}
            style={{ transition: 'stroke-dasharray 0.1s linear' }}
          />
        </svg>

        {/* Button content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full">
          <span className="text-3xl">🆘</span>
          {holdProgress > 0 && (
            <span className="text-xs font-bold mt-1">{holdProgress}%</span>
          )}
        </div>
      </button>

      {/* Info Text */}
      <div className="absolute bottom-24 right-0 bg-red-100 dark:bg-red-900/30 border border-red-400 rounded-lg p-3 max-w-xs text-sm text-red-800 dark:text-red-300">
        <strong>🚨 HOLD for 3 seconds</strong> to trigger emergency alert. Nearby donors will be notified immediately.
      </div>
    </div>
  );
};

export default EmergencySOSButton;
