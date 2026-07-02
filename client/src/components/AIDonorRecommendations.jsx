import { MapPin, Heart, CheckCircle, Trophy } from 'lucide-react';

const AIDonorRecommendations = ({ donors = [], bloodGroup = 'O+' }) => {
  // Mock data for demo if no donors provided
  const mockDonors = [
    {
      score: 94,
      responseRate: 95,
      reputationScore: 88,
      distance: 2.3,
      donor: { isEligible: true },
      breakdown: {
        distance: 95,
        eligibility: 100,
        availability: 100,
        donationGap: 80,
        bloodMatch: 100,
        reputation: 88,
      },
      user: {
        name: 'Raj Kumar',
        bloodGroup: 'O+',
        availability: 'available',
        city: 'Vijayawada',
      },
    },
    {
      score: 87,
      responseRate: 85,
      reputationScore: 82,
      distance: 4.5,
      donor: { isEligible: true },
      breakdown: {
        distance: 75,
        eligibility: 100,
        availability: 80,
        donationGap: 100,
        bloodMatch: 100,
        reputation: 82,
      },
      user: {
        name: 'Priya Singh',
        bloodGroup: 'O+',
        availability: 'available',
        city: 'Vijayawada',
      },
    },
    {
      score: 79,
      responseRate: 80,
      reputationScore: 75,
      distance: 6.2,
      donor: { isEligible: true },
      breakdown: {
        distance: 65,
        eligibility: 100,
        availability: 60,
        donationGap: 90,
        bloodMatch: 100,
        reputation: 75,
      },
      user: {
        name: 'Amit Patel',
        bloodGroup: 'O+',
        availability: 'busy',
        city: 'Vijayawada',
      },
    },
  ];

  const displayDonors = donors.length > 0 ? donors : mockDonors;

  const getDonorBadge = (score) => {
    if (score >= 90) return { label: 'Perfect Match', color: 'from-yellow-400 to-yellow-600', icon: '⭐' };
    if (score >= 80) return { label: 'Excellent', color: 'from-green-400 to-green-600', icon: '✨' };
    if (score >= 70) return { label: 'Good', color: 'from-blue-400 to-blue-600', icon: '👍' };
    return { label: 'Fair', color: 'from-gray-400 to-gray-600', icon: '👌' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <style>{`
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

        .donor-card {
          animation: slideInUp 0.6s ease-out;
          transition: all 0.3s ease;
        }

        .donor-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(220, 0, 0, 0.15);
        }

        .score-ring {
          transition: all 0.3s ease;
        }

        .score-ring-circle {
          stroke-dasharray: 565.48;
          stroke-dashoffset: 565.48;
          animation: fillRing 2s ease-out forwards;
        }

        @keyframes fillRing {
          to {
            stroke-dashoffset: 0;
          }
        }

        .breakdown-bar {
          transition: all 0.3s ease;
        }

        .breakdown-bar:hover {
          transform: scaleX(1.05);
          transform-origin: left;
        }
      `}</style>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-600 mb-4">🤖 AI Powered Donor Matching</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Top matched donors for <span className="font-bold text-red-600">{bloodGroup}</span> blood type
          </p>
        </div>

        {/* Ranking Info */}
        <div className="bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/20 dark:to-pink-900/20 border border-red-300 dark:border-red-800 rounded-xl p-6 mb-8">
          <h3 className="font-bold text-red-800 dark:text-red-300 mb-3">📊 AI Priority Score Calculation:</h3>
          <div className="grid md:grid-cols-5 gap-4 text-sm">
            <div>
              <span className="font-bold text-red-700 dark:text-red-400">40%</span>
              <p className="text-red-600 dark:text-red-300">Distance</p>
            </div>
            <div>
              <span className="font-bold text-red-700 dark:text-red-400">25%</span>
              <p className="text-red-600 dark:text-red-300">Eligibility</p>
            </div>
            <div>
              <span className="font-bold text-red-700 dark:text-red-400">20%</span>
              <p className="text-red-600 dark:text-red-300">Availability</p>
            </div>
            <div>
              <span className="font-bold text-red-700 dark:text-red-400">15%</span>
              <p className="text-red-600 dark:text-red-300">Donation History</p>
            </div>
            <div>
              <span className="font-bold text-red-700 dark:text-red-400">×100</span>
              <p className="text-red-600 dark:text-red-300">Blood Match</p>
            </div>
          </div>
        </div>

        {/* Donor Cards */}
        <div className="space-y-6">
          {displayDonors.map((donor, index) => {
            const badge = getDonorBadge(donor.score);
            return (
              <div
                key={index}
                className="donor-card bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg border-2 border-transparent hover:border-red-300 dark:hover:border-red-700"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    {/* Donor Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                          #{index + 1} - {donor.user?.name}
                        </h3>
                        {(donor.donor?.eligible || donor.donor?.isEligible) && (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <div className="flex items-center gap-1">
                          <span className="text-lg">🩸</span>
                          <span className="font-semibold">{donor.user?.bloodGroup}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{donor.distance?.toFixed?.(1) || '0'} km away</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4" />
                          <span>{donor.user?.city}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className={`text-xs px-3 py-1 rounded-full font-bold bg-gradient-to-r ${badge.color} text-white`}>
                          {badge.icon} {badge.label}
                        </span>
                        <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                          donor.user?.availability === 'available'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : donor.user?.availability === 'busy'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {donor.user?.availability === 'available' ? '✓ Available' : 
                           donor.user?.availability === 'busy' ? '⏱ Busy' : '✗ Unavailable'}
                        </span>
                      </div>
                    </div>

                    {/* Score Circle */}
                    <div className="score-ring text-center">
                      <svg width="120" height="120" viewBox="0 0 120 120" className="transform -rotate-90">
                        <circle
                          cx="60"
                          cy="60"
                          r="54"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="4"
                          className="dark:stroke-gray-700"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="54"
                          fill="none"
                          stroke="#dc2626"
                          strokeWidth="4"
                          strokeDasharray="565.48"
                          strokeLinecap="round"
                          className="score-ring-circle"
                          style={{
                            strokeDashoffset: `${565.48 * (1 - donor.score / 100)}`,
                          }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <div className="text-3xl font-bold text-red-600">{donor.score}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 font-semibold">Score</div>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{donor.responseRate}%</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Response Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{donor.reputationScore}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Reputation</div>
                    </div>
                  </div>

                  {/* Score Breakdown */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-800 dark:text-white text-sm">Score Breakdown:</h4>
                    {[
                      { label: 'Distance', value: donor.breakdown.distance, color: 'bg-blue-500' },
                      { label: 'Eligibility', value: donor.breakdown.eligibility, color: 'bg-green-500' },
                      { label: 'Availability', value: donor.breakdown.availability, color: 'bg-yellow-500' },
                      { label: 'Donation Gap', value: donor.breakdown.donationGap, color: 'bg-purple-500' },
                      { label: 'Blood Match', value: donor.breakdown.bloodMatch, color: 'bg-red-500' },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
                          <span className="font-bold text-gray-800 dark:text-white">{item.value}/100</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div
                            className={`breakdown-bar ${item.color} h-full`}
                            style={{ width: `${item.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 px-6 py-4 flex gap-3">
                  <button className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition-all">
                    ✓ Contact Donor
                  </button>
                  <button className="flex-1 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-2 rounded-lg transition-all">
                    ℹ View Profile
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="mt-12 bg-blue-100 dark:bg-blue-900/20 border border-blue-400 dark:border-blue-800 rounded-lg p-6 text-center text-blue-800 dark:text-blue-300">
          <p className="font-semibold mb-2">💡 AI Matching Algorithm</p>
          <p className="text-sm">
            Our AI system continuously learns from donation patterns to improve donor matching. Donors with higher scores are more likely to respond positively and complete successful donations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIDonorRecommendations;
