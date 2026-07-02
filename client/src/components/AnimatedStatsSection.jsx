import { useEffect, useRef, useState } from 'react';

const stats = [
  { num: 8, label: 'Blood Groups', suffix: '' },
  { num: 90, label: 'Days Gap Rule', suffix: '+' },
  { num: 24, label: 'Hour Support', suffix: '/7' },
  { num: 1, label: 'Can Save', suffix: ' = 3 Lives' },
];

const AnimatedStatsSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style>{`
      @keyframes countUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes slideInStats {
        from {
          opacity: 0;
          transform: translateY(40px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .stats-container {
        background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
      }

      .dark .stats-container {
        background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
      }

      .stat-card-enhanced {
        position: relative;
        background: white;
        border: 2px solid #e5e7eb;
        border-radius: 12px;
        padding: 32px;
        text-align: center;
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        animation: slideInStats 0.8s ease-out;
        overflow: hidden;
      }

      .dark .stat-card-enhanced {
        background: #1f2937;
        border-color: #374151;
      }

      .stat-card-enhanced::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, #dc2626 0%, rgba(220, 0, 0, 0) 100%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .stat-card-enhanced:hover {
        transform: translateY(-10px) scale(1.05);
        border-color: #dc2626;
        box-shadow: 0 20px 40px rgba(220, 0, 0, 0.1);
      }

      .stat-card-enhanced:hover::before {
        opacity: 0.05;
      }

      .stat-number {
        font-size: 3rem;
        font-weight: 900;
        background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        animation: countUp 1s ease-out;
      }

      .stat-label {
        color: #6b7280;
        dark {
          color: #d1d5db;
        }
        font-weight: 600;
        margin-top: 8px;
        animation: countUp 1s ease-out;
      }

      .counter {
        position: relative;
        z-index: 10;
      }

      .pulse-dot {
        position: absolute;
        width: 4px;
        height: 4px;
        background: #dc2626;
        border-radius: 50%;
        animation: pulse-animation 2s ease-in-out infinite;
      }

      @keyframes pulse-animation {
        0%, 100% {
          opacity: 0;
          transform: scale(1);
        }
        50% {
          opacity: 1;
          transform: scale(1.5);
        }
      }

      .stat-card-enhanced:nth-child(1) .pulse-dot {
        top: 10px;
        right: 10px;
        animation-delay: 0s;
      }

      .stat-card-enhanced:nth-child(2) .pulse-dot {
        top: 10px;
        right: 10px;
        animation-delay: 0.5s;
      }

      .stat-card-enhanced:nth-child(3) .pulse-dot {
        top: 10px;
        right: 10px;
        animation-delay: 1s;
      }

      .stat-card-enhanced:nth-child(4) .pulse-dot {
        top: 10px;
        right: 10px;
        animation-delay: 1.5s;
      }
    `}</style>

    <section ref={sectionRef} className="stats-container py-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-red-600 to-red-900 bg-clip-text text-transparent">
            Every Second Counts
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Join thousands of donors ready to help. One donation can save up to three lives.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div 
              key={stat.label} 
              className="stat-card-enhanced"
              style={{
                animationDelay: `${index * 0.15}s`
              }}
            >
              <div className="pulse-dot" />
              <div className="counter">
                <div className="stat-number">
                  {isVisible ? stat.num : 0}{stat.suffix}
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
    </>
  );
};

export default AnimatedStatsSection;
