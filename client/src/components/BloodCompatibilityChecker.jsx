import { useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';

const BloodCompatibilityChecker = () => {
  const [selectedDonor, setSelectedDonor] = useState('O-');
  const [selectedRecipient, setSelectedRecipient] = useState('AB+');

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  const compatibility = {
    'O-': {
      canDonorTo: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
      name: 'Universal Donor',
      desc: 'Can donate to anyone',
      color: 'from-red-600 to-red-700',
    },
    'O+': {
      canDonorTo: ['O+', 'A+', 'B+', 'AB+'],
      name: 'Common Donor',
      desc: 'Can donate to positive blood types',
      color: 'from-red-500 to-red-600',
    },
    'A-': {
      canDonorTo: ['A-', 'A+', 'AB-', 'AB+'],
      name: 'Rare Donor',
      desc: 'Can donate to A and AB types',
      color: 'from-pink-600 to-pink-700',
    },
    'A+': {
      canDonorTo: ['A+', 'AB+'],
      name: 'Common Donor',
      desc: 'Can donate to A+ and AB+',
      color: 'from-pink-500 to-pink-600',
    },
    'B-': {
      canDonorTo: ['B-', 'B+', 'AB-', 'AB+'],
      name: 'Rare Donor',
      desc: 'Can donate to B and AB types',
      color: 'from-orange-600 to-orange-700',
    },
    'B+': {
      canDonorTo: ['B+', 'AB+'],
      name: 'Common Donor',
      desc: 'Can donate to B+ and AB+',
      color: 'from-orange-500 to-orange-600',
    },
    'AB-': {
      canDonorTo: ['AB-', 'AB+'],
      name: 'Very Rare Donor',
      desc: 'Can only donate to AB types',
      color: 'from-purple-600 to-purple-700',
    },
    'AB+': {
      canDonorTo: ['AB+'],
      name: 'Universal Recipient',
      desc: 'Can only donate to AB+',
      color: 'from-purple-500 to-purple-600',
    },
  };

  const canDonate = compatibility[selectedDonor].canDonorTo.includes(selectedRecipient);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(220, 0, 0, 0.3);
          }
          50% {
            box-shadow: 0 0 40px rgba(220, 0, 0, 0.5);
          }
        }

        .compatible-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .compatibility-arrow {
          transition: all 0.3s ease;
        }

        .blood-group-btn {
          transition: all 0.3s ease;
        }

        .blood-group-btn:hover {
          transform: scale(1.05);
        }

        .blood-group-btn.active {
          transform: scale(1.1);
          box-shadow: 0 0 30px rgba(220, 0, 0, 0.4);
        }

        .compatibility-table {
          animation: slideInUp 0.8s ease-out;
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-600 mb-4">🩸 Blood Compatibility Checker</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Find compatible blood types for safe transfusions
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Donor Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <span className="text-2xl">🩸</span> Donor Blood Type
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {bloodGroups.map((bg) => (
                <button
                  key={bg}
                  onClick={() => setSelectedDonor(bg)}
                  className={`blood-group-btn py-3 px-4 rounded-lg font-bold transition-all text-white ${
                    selectedDonor === bg
                      ? `bg-gradient-to-r ${compatibility[bg].color} active`
                      : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>

            <div className={`bg-gradient-to-r ${compatibility[selectedDonor].color} rounded-xl p-6 text-white`}>
              <h3 className="text-2xl font-bold mb-2">{compatibility[selectedDonor].name}</h3>
              <p className="text-lg opacity-90">{compatibility[selectedDonor].desc}</p>
            </div>
          </div>

          {/* Recipient Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <span className="text-2xl">👤</span> Recipient Blood Type
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {bloodGroups.map((bg) => (
                <button
                  key={bg}
                  onClick={() => setSelectedRecipient(bg)}
                  className={`blood-group-btn py-3 px-4 rounded-lg font-bold transition-all text-white ${
                    selectedRecipient === bg
                      ? `bg-gradient-to-r ${compatibility[bg].color} active`
                      : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>

            <div className={`bg-gradient-to-r ${compatibility[selectedRecipient].color} rounded-xl p-6 text-white`}>
              <h3 className="text-2xl font-bold mb-2">
                {selectedRecipient === 'AB+' ? 'Universal Recipient' : 'Blood Type Recipient'}
              </h3>
              <p className="text-lg opacity-90">
                {selectedRecipient === 'AB+' ? 'Can receive from any blood type' : 'Can receive specific blood types'}
              </p>
            </div>
          </div>
        </div>

        {/* Compatibility Result */}
        <div
          className={`rounded-2xl p-8 mb-8 transition-all ${
            canDonate
              ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-500 compatible-glow'
              : 'bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-900/30 dark:to-orange-900/30 border-2 border-red-500'
          }`}
        >
          <div className="flex items-center justify-center gap-6 mb-6">
            <div className="text-center">
              <div className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
                {selectedDonor}
              </div>
              <p className="text-gray-600 dark:text-gray-400 font-semibold">Donor</p>
            </div>

            <div className="compatibility-arrow">
              {canDonate ? (
                <ArrowRight className="w-12 h-12 text-green-600" />
              ) : (
                <div className="w-12 h-12 flex items-center justify-center text-2xl text-red-600">
                  ✗
                </div>
              )}
            </div>

            <div className="text-center">
              <div className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
                {selectedRecipient}
              </div>
              <p className="text-gray-600 dark:text-gray-400 font-semibold">Recipient</p>
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2 text-gray-800 dark:text-white">
              {canDonate ? '✅ COMPATIBLE' : '❌ NOT COMPATIBLE'}
            </h3>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              {canDonate
                ? `${selectedDonor} blood can be safely transfused to ${selectedRecipient}`
                : `${selectedDonor} blood cannot be safely transfused to ${selectedRecipient}`}
            </p>
          </div>
        </div>

        {/* Compatibility Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg compatibility-table">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">📋 Universal Compatibility Chart</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-center">
              <thead>
                <tr className="border-b-2 border-gray-300 dark:border-gray-700">
                  <th className="py-4 px-4 font-bold text-gray-800 dark:text-white">Blood Type</th>
                  <th className="py-4 px-4 font-bold text-gray-800 dark:text-white">Can Donate To</th>
                  <th className="py-4 px-4 font-bold text-gray-800 dark:text-white">Rarity</th>
                </tr>
              </thead>
              <tbody>
                {bloodGroups.map((bg, idx) => (
                  <tr
                    key={bg}
                    className={`border-b border-gray-200 dark:border-gray-700 ${idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900/50' : ''}`}
                  >
                    <td className={`py-4 px-4 font-bold text-lg bg-gradient-to-r ${compatibility[bg].color} bg-clip-text text-transparent`}>
                      {bg}
                    </td>
                    <td className="py-4 px-4 text-gray-700 dark:text-gray-300">
                      {compatibility[bg].canDonorTo.join(', ')}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full font-semibold text-sm ${
                        bg === 'O-' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                        bg === 'AB+' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                        bg.includes('-') ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
                        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      }`}>
                        {bg === 'O-' ? '⭐ Universal' : bg === 'AB+' ? '⭐ Universal Recipient' : bg.includes('-') ? '🔴 Rare' : '🟢 Common'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Key Facts */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="bg-blue-100 dark:bg-blue-900/30 border-l-4 border-blue-500 p-6 rounded-lg">
            <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-2">💡 Universal Donors</h3>
            <p className="text-blue-700 dark:text-blue-400">
              O- blood type individuals are universal donors. Their blood can be given to anyone, making them critical during emergencies.
            </p>
          </div>

          <div className="bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 p-6 rounded-lg">
            <h3 className="font-bold text-green-800 dark:text-green-300 mb-2">✅ Universal Recipients</h3>
            <p className="text-green-700 dark:text-green-400">
              AB+ blood type individuals are universal recipients. They can receive blood from any blood type.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodCompatibilityChecker;
