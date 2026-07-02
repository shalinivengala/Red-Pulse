import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const AnimatedHero = () => {
  const [scrollY, setScrollY] = useState(0);
  const titleRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Animate text on mount
    const title = titleRef.current;
    if (!title) return;

    const text = title.textContent;
    const chars = text.split('');
    title.innerHTML = '';

    chars.forEach((char, index) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.style.opacity = '0';
      span.style.display = 'inline-block';
      span.style.animation = `fadeInUp 0.6s ease ${index * 0.05}s forwards`;
      title.appendChild(span);
    });
  }, []);

  return (
    <>
      <style>{`
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes slideInLeft {
        from {
          opacity: 0;
          transform: translateX(-50px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }

      @keyframes pulse-glow {
        0%, 100% {
          box-shadow: 0 0 20px rgba(220, 0, 0, 0.3);
        }
        50% {
          box-shadow: 0 0 40px rgba(220, 0, 0, 0.5);
        }
      }

      @keyframes float {
        0%, 100% {
          transform: translateY(0px);
        }
        50% {
          transform: translateY(-20px);
        }
      }

      .hero-gradient {
        background: linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #7c2d12 100%);
        position: relative;
        overflow: hidden;
      }

      .hero-content {
        animation: slideInLeft 0.8s ease 0.2s both;
      }

      .cta-button {
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      .cta-button::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.1);
        transition: left 0.3s ease;
      }

      .cta-button:hover::before {
        left: 100%;
      }

      .cta-button:hover {
        transform: translateY(-3px);
        animation: pulse-glow 1.5s ease-in-out;
      }

      .feature-card {
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        transform-origin: center;
      }

      .feature-card:hover {
        transform: translateY(-8px) scale(1.02);
        box-shadow: 0 20px 40px rgba(220, 0, 0, 0.2);
      }

      .stats-card {
        animation: fadeInUp 0.8s ease forwards;
      }

      .parallax-layer {
        will-change: transform;
      }
    `}</style>

    <section 
      ref={containerRef}
      className="hero-gradient text-white overflow-hidden relative"
      style={{
        paddingTop: '96px',
        paddingBottom: '96px'
      }}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="parallax-layer absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.5}px)` }}
        />
        <div 
          className="parallax-layer absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          <h1 
            ref={titleRef}
            className="text-4xl md:text-6xl font-extrabold leading-tight mb-6"
          >
            Save Lives with Blood Donation & Emergency Finder
          </h1>

          <p 
            className="hero-content text-lg md:text-xl text-red-100 mb-8"
          >
            Connect blood donors, patients, hospitals, and blood banks in real-time during emergencies.
            AI-powered matching finds the nearest eligible donors instantly.
          </p>

          <div className="hero-content flex flex-wrap gap-4">
            <Link 
              to="/register" 
              className="cta-button bg-white text-red-700 font-semibold px-8 py-4 rounded-lg hover:shadow-2xl"
            >
              🩸 Become a Donor
            </Link>
            <Link 
              to="/register" 
              className="cta-button border-2 border-white text-white font-semibold px-8 py-4 rounded-lg hover:bg-red-600/20"
            >
              🚨 Request Blood Now
            </Link>
          </div>
        </div>
      </div>
    </section>
    </>
  );
};

export default AnimatedHero;
