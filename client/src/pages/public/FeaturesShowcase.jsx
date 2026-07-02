import { Link } from 'react-router-dom';
import { Brain, Heart, CheckCircle, Zap, Shield, MapPin } from 'lucide-react';

const AIFeaturesShowcase = () => {
  const features = [
    {
      id: 1,
      title: 'AI Donor Matching',
      description: 'Smart algorithm ranks donors using 40% distance, 25% eligibility, 20% availability, and 15% donation history for optimal matches.',
      icon: Brain,
      color: 'from-purple-500 to-indigo-600',
      link: '/ai-donor-match',
      stats: ['Top 10 Matches', 'Real-Time Ranking', '94% Accuracy'],
    },
    {
      id: 2,
      title: 'Blood Compatibility',
      description: 'Interactive blood group compatibility checker. Find universal donors and recipients instantly with our visual guide.',
      icon: Heart,
      color: 'from-red-500 to-pink-600',
      link: '/blood-compatibility',
      stats: ['All 8 Groups', 'Universal Match', '100% Accurate'],
    },
    {
      id: 3,
      title: 'Donor Eligibility',
      description: 'Complete health assessment questionnaire. Get instant eligibility results and next donation date recommendations.',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-600',
      link: '/eligibility-check',
      stats: ['7 Health Checks', 'Instant Results', 'Eligibility Score'],
    },
    {
      id: 4,
      title: 'Emergency SOS',
      description: 'One-tap emergency alert system. Automatically notifies nearby eligible donors, hospitals, and blood banks.',
      icon: Zap,
      color: 'from-orange-500 to-red-600',
      link: '/',
      stats: ['1-Click Alert', 'Real-Time Notif', '< 2 Min Response'],
    },
    {
      id: 5,
      title: 'Blood Demand Prediction',
      description: 'AI predicts blood shortages based on historical data, seasonal trends, and regional patterns.',
      icon: Shield,
      color: 'from-blue-500 to-cyan-600',
      link: '/',
      stats: ['Weekly Forecast', 'Monthly Trends', 'Regional Map'],
    },
    {
      id: 6,
      title: 'Heat Map Visualization',
      description: 'Real-time map showing blood availability across regions with color-coded shortage alerts.',
      icon: MapPin,
      color: 'from-yellow-500 to-orange-600',
      link: '/',
      stats: ['Live Updates', 'City-Wide View', 'Priority Alerts'],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-20 px-4">
      <style>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .feature-card {
          animation: slideInUp 0.6s ease-out;
          transition: all 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
        }

        .icon-container {
          transition: all 0.3s ease;
        }

        .feature-card:hover .icon-container {
          transform: scale(1.1) rotate(5deg);
        }

        .gradient-text {
          background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 25%, #c44569 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            🤖 AI-Powered Features
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Intelligent blood donation ecosystem powered by machine learning, real-time data, and predictive analytics
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 text-white font-semibold">
              ⚡ Real-Time Processing
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 text-white font-semibold">
              🎯 AI Matching
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 text-white font-semibold">
              📊 Predictive Analytics
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.id}
                to={feature.link}
                className="feature-card group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-gray-600 h-full">
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                  <div className="relative p-8 h-full flex flex-col">
                    {/* Icon */}
                    <div className={`icon-container w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-gray-300 text-sm leading-relaxed mb-6 flex-1">
                      {feature.description}
                    </p>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-6">
                      {feature.stats.map((stat, i) => (
                        <div
                          key={i}
                          className="bg-gray-700/50 rounded-lg p-2 text-center text-xs font-semibold text-gray-200"
                        >
                          {stat}
                        </div>
                      ))}
                    </div>

                    {/* CTA Button */}
                    <div className={`w-full py-3 rounded-lg bg-gradient-to-r ${feature.color} text-white font-bold text-center group-hover:shadow-lg transition-all`}>
                      Explore →
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Key Advantages */}
        <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 border border-blue-700/50 rounded-2xl p-12 mb-16">
          <h2 className="text-3xl font-bold text-white mb-8">✨ Key Advantages</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Faster Matching', desc: 'Find compatible donors in seconds' },
              { title: 'Higher Success', desc: 'AI predicts donor response likelihood' },
              { title: 'Smart Routing', desc: 'Optimal path planning for donors' },
              { title: 'Predictive', desc: 'Forecast blood demand trends' },
              { title: 'Verified Data', desc: 'All donor information authenticated' },
              { title: 'Real-Time', desc: 'Live updates on availability' },
              { title: 'Emergency Ready', desc: 'Priority alert system active 24/7' },
              { title: 'Analytics', desc: 'Deep insights into donation patterns' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <h4 className="font-bold text-white mb-2">{item.title}</h4>
                <p className="text-gray-300 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-white mb-8">🛠 Technology Stack</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Frontend</h3>
              <ul className="space-y-2 text-gray-300">
                <li>✓ React + Vite</li>
                <li>✓ Real-time WebSockets</li>
                <li>✓ Interactive Maps</li>
                <li>✓ Dark Mode Support</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Backend</h3>
              <ul className="space-y-2 text-gray-300">
                <li>✓ Node.js + Express</li>
                <li>✓ MongoDB Atlas</li>
                <li>✓ AI Engine</li>
                <li>✓ Socket.io</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Integration</h3>
              <ul className="space-y-2 text-gray-300">
                <li>✓ Firebase FCM</li>
                <li>✓ Google Maps API</li>
                <li>✓ Polygon Blockchain</li>
                <li>✓ Geolocation API</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIFeaturesShowcase;
