import { Heart, Search, Shield, Zap, Users, MapPin } from 'lucide-react';

const features = [
  { icon: Search, title: 'Find Donors Fast', desc: 'Search by blood group, city, and distance using geolocation.' },
  { icon: Zap, title: 'Real-Time Alerts', desc: 'Instant notifications via Socket.io when emergencies arise.' },
  { icon: Shield, title: 'Verified Donors', desc: 'Admin-verified donors and hospitals for trusted connections.' },
  { icon: Heart, title: 'AI Matching', desc: 'Smart donor ranking based on distance, eligibility, and availability.' },
  { icon: Users, title: 'Multi-Role Platform', desc: 'Donors, patients, hospitals, blood banks, and admins.' },
  { icon: MapPin, title: 'Location-Based', desc: 'Haversine distance calculation for nearest donor discovery.' },
];

const AnimatedFeaturesSection = () => {
  return (
    <>
      <style>{`
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(40px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .features-section {
        animation: slideUp 0.8s ease-out;
      }

      .feature-card-enhanced {
        position: relative;
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        background: linear-gradient(135deg, #fff 0%, #f9fafb 100%);
        border: 1px solid #e5e7eb;
        animation: slideUp 0.8s ease-out;
      }

      .feature-card-enhanced::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, #dc2626 0%, transparent 50%);
        opacity: 0;
        border-radius: inherit;
        transition: opacity 0.3s ease;
        pointer-events: none;
      }

      .feature-card-enhanced:hover::before {
        opacity: 0.05;
      }

      .feature-card-enhanced:hover {
        transform: translateY(-12px) scale(1.02);
        box-shadow: 0 25px 50px -12px rgba(220, 0, 0, 0.15);
        border-color: #dc2626;
      }

      .icon-wrapper {
        position: relative;
        transition: all 0.3s ease;
        animation: fadeIn 0.6s ease forwards;
      }

      .feature-card-enhanced:hover .icon-wrapper {
        transform: scale(1.15) rotate(5deg);
        animation: pulse 0.6s ease-in-out;
      }

      @keyframes pulse {
        0%, 100% {
          filter: drop-shadow(0 0 0px rgba(220, 0, 0, 0));
        }
        50% {
          filter: drop-shadow(0 0 12px rgba(220, 0, 0, 0.4));
        }
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: scale(0.8);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      .feature-title {
        transition: color 0.3s ease;
      }

      .feature-card-enhanced:hover .feature-title {
        color: #dc2626;
      }

      .feature-description {
        transition: color 0.3s ease;
      }

      .feature-card-enhanced:hover .feature-description {
        color: #6b7280;
      }

      .section-header {
        animation: slideUp 0.8s ease-out;
      }
    `}</style>

    <section className="features-section max-w-7xl mx-auto px-4 py-20">
      <div className="section-header">
        <h2 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-red-600 to-red-900 bg-clip-text text-transparent">
          Why BloodFinder?
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-16 max-w-2xl mx-auto text-lg">
          A production-ready platform built for emergencies, placements, and hackathons with cutting-edge technology.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((f, index) => (
          <div 
            key={f.title} 
            className="feature-card-enhanced rounded-xl p-8"
            style={{
              animationDelay: `${index * 0.1}s`
            }}
          >
            <div className="icon-wrapper w-14 h-14 bg-gradient-to-br from-red-100 to-red-50 dark:from-red-900/30 dark:to-red-900/10 rounded-xl flex items-center justify-center mb-6">
              <f.icon className="w-7 h-7 text-red-600" />
            </div>
            <h3 className="feature-title font-bold text-xl mb-3">{f.title}</h3>
            <p className="feature-description text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
    </>
  );
};

export default AnimatedFeaturesSection;
