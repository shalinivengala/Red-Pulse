import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  Heart, Search, Shield, Zap, Users, MapPin,
  ChevronDown, ArrowRight, Activity, Database,
  Lock, TrendingUp, Award, Clock, Globe,
} from 'lucide-react';
import BloodDrops3D from '../../components/BloodDrops3D';
import BloodCompatibilityWheel from '../../components/BloodCompatibilityWheel';
import LiveDonorTicker from '../../components/LiveDonorTicker';
import TestimonialsCarousel from '../../components/TestimonialsCarousel';
import AIMatchingRadar from '../../components/AIMatchingRadar';
import BloodBagTracker from '../../components/BloodBagTracker';

// ── Animated counter ───────────────────────────────────────────────
function useCounter(target, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (typeof target !== 'number') { setValue(target); return; }
    let startTime = null;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      setValue(Math.floor(easeOut(p) * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return value;
}

// ── Intersection observer hook ─────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ── Data ───────────────────────────────────────────────────────────
const features = [
  {
    icon: Search, title: 'AI Donor Matching',
    desc: 'Priority scoring ranks donors by distance, eligibility, history, and real-time availability — top 10 matches in under 2 seconds.',
    color: 'from-rose-500 to-red-700', glow: 'rgba(220,38,38,0.4)',
    badge: 'AI Powered', badgeColor: 'bg-rose-900/50 text-rose-300',
  },
  {
    icon: Zap, title: 'Emergency SOS',
    desc: 'One-click SOS broadcasts to nearest donors, hospitals, and blood banks simultaneously. Critical cases in under 60 seconds.',
    color: 'from-orange-500 to-rose-600', glow: 'rgba(249,115,22,0.4)',
    badge: '< 60s Response', badgeColor: 'bg-orange-900/50 text-orange-300',
  },
  {
    icon: Activity, title: 'Live Heatmap',
    desc: 'City-wise blood availability heatmap with green/yellow/red shortage zones. Real-time updates every 5 minutes.',
    color: 'from-red-600 to-rose-800', glow: 'rgba(190,18,60,0.4)',
    badge: 'Real-Time', badgeColor: 'bg-red-900/50 text-red-300',
  },
  {
    icon: TrendingUp, title: 'Demand Prediction',
    desc: 'ML model trained on seasonal trends, regional data, and emergency history. Predicts shortages weeks in advance.',
    color: 'from-pink-600 to-red-700', glow: 'rgba(219,39,119,0.4)',
    badge: 'ML Forecast', badgeColor: 'bg-pink-900/50 text-pink-300',
  },
  {
    icon: Lock, title: 'Blockchain Ledger',
    desc: 'Every donation recorded on Polygon testnet. Tamper-proof donation history with donor reputation scores.',
    color: 'from-red-500 to-rose-700', glow: 'rgba(244,63,94,0.35)',
    badge: 'Polygon Chain', badgeColor: 'bg-red-900/50 text-red-300',
  },
  {
    icon: Shield, title: 'Verified Donors',
    desc: 'Aadhaar-based KYC verification, medical eligibility checks, and admin approval ensures 100% trusted connections.',
    color: 'from-rose-600 to-red-800', glow: 'rgba(190,18,60,0.35)',
    badge: 'Aadhaar KYC', badgeColor: 'bg-rose-900/50 text-rose-300',
  },
  {
    icon: MapPin, title: 'Location Tracking',
    desc: 'After a donor accepts, patients track live location with ETA. Haversine-based distance for sub-meter accuracy.',
    color: 'from-red-600 to-pink-700', glow: 'rgba(220,38,38,0.35)',
    badge: 'GPS Live', badgeColor: 'bg-red-900/50 text-red-300',
  },
  {
    icon: Award, title: 'Gamification',
    desc: 'Earn points, unlock Bronze → Platinum → Life Saver badges. City, state, and national leaderboards.',
    color: 'from-amber-600 to-red-700', glow: 'rgba(245,158,11,0.3)',
    badge: 'Leaderboard', badgeColor: 'bg-amber-900/50 text-amber-300',
  },
  {
    icon: Database, title: 'Smart Inventory',
    desc: 'AI-powered expiry tracking, restocking suggestions, and shortage alerts for blood banks and hospitals.',
    color: 'from-rose-500 to-red-700', glow: 'rgba(220,38,38,0.35)',
    badge: 'AI Managed', badgeColor: 'bg-rose-900/50 text-rose-300',
  },
];

const stats = [
  { num: 50000, suffix: '+', label: 'Registered Donors', icon: '🩸', decimals: 0 },
  { num: 98, suffix: '%', label: 'Request Fulfillment', icon: '✅', decimals: 0 },
  { num: 8, suffix: 'min', label: 'Avg. Response Time', icon: '⚡', decimals: 0 },
  { num: 3, suffix: 'x', label: 'Lives Per Donation', icon: '❤️', decimals: 0 },
  { num: 500, suffix: '+', label: 'Partner Hospitals', icon: '🏥', decimals: 0 },
  { num: 24, suffix: '/7', label: 'Emergency SOS', icon: '🚨', decimals: 0 },
];

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const steps = [
  {
    step: '01', title: 'Register & Verify',
    desc: 'Sign up in 2 minutes. Complete Aadhaar KYC and medical eligibility — get your verified donor badge.',
    icon: '👤', color: 'from-red-600 to-rose-700',
  },
  {
    step: '02', title: 'AI Matches You',
    desc: 'Our algorithm instantly scores nearby donors on 7 parameters and surfaces the top 10 most reliable matches.',
    icon: '🤖', color: 'from-orange-500 to-red-600',
  },
  {
    step: '03', title: 'Real-Time Coordination',
    desc: 'Accept via push notification, track donor live on map, and confirm donation with blockchain verification.',
    icon: '📱', color: 'from-rose-500 to-pink-700',
  },
  {
    step: '04', title: 'Save a Life',
    desc: 'Donation recorded on-chain, reputation score updated, and you earn your Life Saver badge. 🎉',
    icon: '❤️', color: 'from-red-500 to-rose-600',
  },
];

// ── Floating blood type badge ──────────────────────────────────────
const FloatingBadge = ({ type, style }) => (
  <div
    className="absolute select-none font-black text-white/90 pointer-events-none
                flex items-center justify-center rounded-full border border-white/15
                backdrop-blur-sm shadow-lg animate-blood-float"
    style={{
      background: 'radial-gradient(circle at 35% 35%, rgba(220,38,38,0.95), rgba(100,0,0,0.88))',
      boxShadow: '0 4px 20px rgba(200,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
      ...style,
    }}
  >
    {type}
  </div>
);

// ── Heartbeat SVG ─────────────────────────────────────────────────
const HeartbeatLine = () => (
  <svg
    viewBox="0 0 560 70"
    className="w-full max-w-md opacity-80"
    fill="none"
    stroke="url(#hbGrad)"
    strokeWidth="2.5"
    style={{ filter: 'drop-shadow(0 0 8px #ef4444)' }}
  >
    <defs>
      <linearGradient id="hbGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#5a0000" />
        <stop offset="30%" stopColor="#dc2626" />
        <stop offset="50%" stopColor="#ff6b6b" />
        <stop offset="70%" stopColor="#dc2626" />
        <stop offset="100%" stopColor="#5a0000" />
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
    <polyline
      filter="url(#glow)"
      points="0,35 55,35 75,12 93,58 112,5 130,62 148,35 210,35 232,18 250,50 268,35 560,35"
    />
  </svg>
);

// ── Feature card ──────────────────────────────────────────────────
const FeatureCard = ({ f, index }) => {
  const [hovered, setHovered] = useState(false);
  const [ref, inView] = useInView(0.1);
  return (
    <div
      ref={ref}
      className="relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 group"
      style={{
        transform: inView
          ? (hovered ? 'translateY(-10px) scale(1.02)' : 'translateY(0) scale(1)')
          : 'translateY(24px)',
        opacity: inView ? 1 : 0,
        boxShadow: hovered
          ? `0 28px 70px ${f.glow}, 0 0 0 1px rgba(255,255,255,0.08)`
          : '0 4px 24px rgba(0,0,0,0.3)',
        animationDelay: `${index * 0.08}s`,
        transition: 'transform 0.5s ease, opacity 0.6s ease, box-shadow 0.3s ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Glass bg */}
      <div className="absolute inset-0 bg-white/[0.04] backdrop-blur-sm" />
      <div className="absolute inset-0 border border-white/8 rounded-2xl" />

      {/* Gradient top accent */}
      <div
        className={`absolute top-0 left-0 right-0 bg-gradient-to-r ${f.color} transition-all duration-500`}
        style={{ height: hovered ? 3 : 2 }}
      />

      {/* Glow orb */}
      <div
        className="absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl transition-opacity duration-500 pointer-events-none"
        style={{ background: f.glow, opacity: hovered ? 0.65 : 0.18 }}
      />

      {/* Scan line on hover */}
      {hovered && (
        <div
          className="absolute inset-x-0 h-px pointer-events-none"
          style={{
            background: `linear-gradient(90deg, transparent, ${f.glow}, transparent)`,
            animation: 'scan-line 1.5s linear infinite',
          }}
        />
      )}

      <div className="relative p-6">
        {/* Icon */}
        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4
                         bg-gradient-to-br ${f.color} shadow-lg transition-all duration-300
                         group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-2xl`}>
          <f.icon className="w-7 h-7 text-white" />
        </div>

        {/* Badge */}
        <div className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full mb-3 ${f.badgeColor} border border-white/10`}>
          {f.badge}
        </div>

        <h3 className="font-bold text-lg mb-2 text-white group-hover:text-red-100 transition-colors">{f.title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>

        <div className={`mt-5 flex items-center gap-1 text-sm font-semibold transition-all duration-300
                         text-red-400 opacity-0 group-hover:opacity-100 translate-x-[-8px] group-hover:translate-x-0`}>
          Explore <ArrowRight className="w-3.5 h-3.5 mt-0.5" />
        </div>
      </div>
    </div>
  );
};

// ── Stat card ─────────────────────────────────────────────────────
const StatCard = ({ s, started }) => {
  const val = useCounter(s.num, 2200, started);
  const [ref, inView] = useInView(0.2);
  return (
    <div
      ref={ref}
      className="relative group rounded-2xl overflow-hidden text-center p-6 border border-white/8
                 bg-white/[0.04] backdrop-blur-sm hover:border-red-500/50 hover:bg-white/8
                 transition-all duration-400 hover:shadow-[0_0_40px_rgba(220,38,38,0.2)]"
      style={{
        transform: inView ? 'translateY(0)' : 'translateY(20px)',
        opacity: inView ? 1 : 0,
        transition: 'transform 0.6s ease, opacity 0.6s ease',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: 'radial-gradient(circle at 50% 50%, rgba(220,38,38,0.08), transparent 70%)' }}
      />

      <div className="text-3xl mb-2">{s.icon}</div>
      <div
        className="text-4xl font-black text-white mb-1 tabular-nums"
        style={{ textShadow: '0 0 25px rgba(239,68,68,0.7)' }}
      >
        {val.toLocaleString()}{s.suffix}
      </div>
      <div className="text-gray-400 text-sm font-medium">{s.label}</div>
    </div>
  );
};

// ── Step card ─────────────────────────────────────────────────────
const StepCard = ({ item, index }) => {
  const [ref, inView] = useInView(0.15);
  return (
    <div
      ref={ref}
      className="relative text-center group p-8 rounded-2xl border border-white/8
                 hover:border-red-700/50 transition-all duration-400
                 hover:bg-red-950/25 hover:shadow-[0_0_50px_rgba(220,38,38,0.15)]"
      style={{
        transform: inView ? 'translateY(0)' : 'translateY(32px)',
        opacity: inView ? 1 : 0,
        transition: `transform 0.6s ease ${index * 0.15}s, opacity 0.6s ease ${index * 0.15}s`,
        background: 'rgba(20,0,0,0.4)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Step number */}
      <div
        className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl text-3xl mb-5
                    bg-gradient-to-br ${item.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}
      >
        {item.icon}
      </div>
      <div className="text-xs font-black tracking-[0.3em] text-red-700 mb-2 uppercase">{item.step}</div>
      <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>

      {/* Connector dot */}
      {index < steps.length - 1 && (
        <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-10">
          <div className="w-8 h-px bg-gradient-to-r from-red-700 to-transparent" />
        </div>
      )}
    </div>
  );
};

// ── MAIN COMPONENT ────────────────────────────────────────────────
const Home = () => {
  const { darkMode } = useTheme();
  const [scrollY, setScrollY] = useState(0);
  const [statsStarted, setStatsStarted] = useState(false);
  const statsRef = useRef(null);
  const heroRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStatsStarted(true); },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const heroParallax = scrollY * 0.38;
  const parallaxX = (mousePos.x - 0.5) * 18;
  const parallaxY = (mousePos.y - 0.5) * 12;

  return (
    <div className="bg-slate-50 text-slate-800 dark:bg-gray-950 dark:text-white overflow-x-hidden transition-colors duration-300">

      {/* ══════════════════════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col justify-center overflow-hidden"
      >
        {/* Deep background gradient */}
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background: darkMode
              ? `radial-gradient(ellipse 110% 80% at ${52 + parallaxX * 0.3}% ${42 + parallaxY * 0.3}%, rgba(130,0,0,0.55) 0%, transparent 70%),
                 linear-gradient(135deg, #0d0000 0%, #1a0000 30%, #0b0000 65%, #040000 100%)`
              : `radial-gradient(ellipse 110% 80% at ${52 + parallaxX * 0.3}% ${42 + parallaxY * 0.3}%, rgba(254,205,211,0.55) 0%, transparent 70%),
                 linear-gradient(135deg, #f8fafc 0%, #fff1f2 30%, #f1f5f9 65%, #ffffff 100%)`,
          }}
        />

        {/* Animated grid */}
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.025]"
          style={{
            backgroundImage: darkMode
              ? 'linear-gradient(rgba(220,38,38,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.9) 1px, transparent 1px)'
              : 'linear-gradient(rgba(244,63,94,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(244,63,94,0.35) 1px, transparent 1px)',
            backgroundSize: '55px 55px',
            transform: `translateY(${heroParallax * 0.25}px) translateX(${parallaxX * 0.5}px)`,
          }}
        />

        {/* Morphing blob 1 */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: 500,
            height: 500,
            borderRadius: '40% 60% 70% 30% / 50% 40% 60% 50%',
            background: darkMode
              ? 'radial-gradient(circle, rgba(180,0,0,0.2), transparent 70%)'
              : 'radial-gradient(circle, rgba(254,205,211,0.55), transparent 70%)',
            top: '5%',
            right: '8%',
            filter: 'blur(60px)',
            transform: `translate(${parallaxX * 1.5}px, ${parallaxY}px)`,
            animation: 'morph-blob 12s ease-in-out infinite',
          }}
        />

        {/* Morphing blob 2 */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: 380,
            height: 380,
            borderRadius: '60% 40% 30% 70% / 40% 60% 50% 50%',
            background: darkMode
              ? 'radial-gradient(circle, rgba(120,0,0,0.15), transparent 70%)'
              : 'radial-gradient(circle, rgba(253,164,175,0.45), transparent 70%)',
            bottom: '10%',
            left: '5%',
            filter: 'blur(50px)',
            transform: `translate(${-parallaxX}px, ${-parallaxY * 0.8}px)`,
            animation: 'morph-blob 16s ease-in-out infinite reverse',
          }}
        />

        {/* 3D Blood Drops Canvas */}
        <BloodDrops3D />



        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: darkMode
              ? 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 35%, rgba(0,0,0,0.85) 100%)'
              : 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 50%, rgba(241,245,249,0.35) 100%)',
          }}
        />

        {/* Scan line effect */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
          }}
        />

        {/* ── Hero content ── */}
        <div
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24"
          style={{ transform: `translateY(${-heroParallax * 0.18}px)` }}
        >
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Content */}
            <div className="lg:col-span-7 max-w-3xl">
              {/* Live badge */}
              <div className="inline-flex items-center gap-2.5 bg-primary-50 border border-primary-200
                              rounded-full px-5 py-2 text-sm font-semibold text-primary-700 mb-8 backdrop-blur-sm
                              hover:border-primary-300 transition-all duration-300 cursor-default
                              dark:bg-red-950/55 dark:border-red-700/55 dark:text-red-300 dark:hover:border-red-600/80">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                Emergency Response System — Live 24/7
                <span className="ml-1 px-2 py-0.5 bg-primary-100 border border-primary-200 text-primary-800 rounded-full text-[10px] font-bold dark:bg-red-700/50 dark:border-transparent dark:text-red-200">ONLINE</span>
              </div>

              {/* Main headline */}
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black leading-[0.88] tracking-tight mb-7">
                <span className="block text-slate-900 dark:text-white" style={{ animation: 'slide-in-left 0.8s ease both' }}>
                  Every Drop
                </span>
                <span
                  className="block bg-clip-text text-transparent"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #ff8080 0%, #dc2626 35%, #991b1b 70%, #ff6b6b 100%)',
                    filter: 'drop-shadow(0 0 45px rgba(220,38,38,0.55))',
                    animation: 'slide-in-left 0.8s ease 0.15s both',
                  }}
                >
                  Counts.
                </span>
                <span
                  className="block text-slate-700 dark:text-white/85 text-4xl sm:text-5xl lg:text-6xl font-bold mt-2"
                  style={{ animation: 'slide-in-left 0.8s ease 0.3s both' }}
                >
                  Save Lives.
                </span>
              </h1>

              <p className="text-lg md:text-xl text-slate-600 dark:text-gray-300 mb-7 max-w-2xl leading-relaxed"
                style={{ animation: 'fade-in-up 0.8s ease 0.5s both' }}>
                Connect blood donors, patients, hospitals & blood banks in real-time.
                AI-powered matching finds the nearest eligible donor — <em className="text-primary-600 dark:text-red-450 not-italic font-bold">in seconds</em>.
              </p>

              {/* Heartbeat */}
              <div className="mb-10" style={{ animation: 'fade-in-up 0.8s ease 0.7s both' }}>
                <HeartbeatLine />
              </div>

              {/* CTA buttons */}
              <div className="flex flex-wrap gap-4" style={{ animation: 'fade-in-up 0.8s ease 0.9s both' }}>
                <Link
                  to="/register"
                  id="cta-donor"
                  className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-xl
                             font-bold text-white overflow-hidden transition-all duration-300
                             hover:scale-105 hover:shadow-[0_0_50px_rgba(220,38,38,0.55)]"
                  style={{ background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 60%, #7f1d1d 100%)' }}
                >
                  <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {/* Shimmer */}
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)',
                      animation: 'shimmer-sweep 1.5s ease infinite',
                    }}
                  />
                  <Heart className="w-5 h-5 group-hover:scale-125 transition-transform duration-300 animate-heartbeat" />
                  Become a Donor
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>

                <Link
                  to="/register"
                  id="cta-blood"
                  className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-xl
                             font-bold text-white border-2 border-red-700/55
                             hover:border-red-500 hover:bg-red-950/45 transition-all duration-300
                             hover:scale-105 backdrop-blur-sm hover:shadow-[0_0_30px_rgba(220,38,38,0.25)]"
                >
                  <Zap className="w-5 h-5 text-red-400 group-hover:text-red-300 transition-colors" />
                  Request Blood
                </Link>

                <Link
                  to="/about"
                  id="cta-about"
                  className="group inline-flex items-center gap-2 px-6 py-4 rounded-xl
                             font-medium text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-gray-200 transition-all duration-300
                             hover:bg-slate-900/5 dark:hover:bg-white/5"
                >
                  Learn More
                  <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Right Column: AI Matching Radar */}
            <div className="lg:col-span-5 w-full max-w-xl mx-auto" style={{ animation: 'fade-in-up 1.0s ease 0.4s both' }}>
              <AIMatchingRadar />
            </div>

          </div>
        </div>

        {/* Live ticker */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pb-10">
          <LiveDonorTicker />
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-slate-400 dark:text-gray-600">
          <span className="text-[10px] tracking-[0.25em] uppercase">Scroll</span>
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          STATS SECTION
      ══════════════════════════════════════════════════════════════ */}
      <section
        ref={statsRef}
        className="relative py-24 overflow-hidden transition-all duration-300"
        style={{
          background: darkMode
            ? 'linear-gradient(180deg, #0d0000 0%, #150000 100%)'
            : 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)'
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: darkMode ? 'linear-gradient(90deg, transparent, rgba(220,38,38,0.8), transparent)' : 'linear-gradient(90deg, transparent, rgba(244,63,94,0.3), transparent)' }} />

        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-primary-500 mb-4
                            border border-primary-200 bg-primary-50 dark:border-red-900/60 dark:bg-transparent rounded-full px-4 py-1.5">
              Impact by Numbers
            </div>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3">Every Second Counts</h2>
            <p className="text-slate-500 dark:text-gray-500 max-w-md mx-auto">Real-time statistics from our network of donors, hospitals, and blood banks across India.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.map((s) => (
              <StatCard key={s.label} s={s} started={statsStarted} />
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(220,38,38,0.5), transparent)' }} />
      </section>

      {/* ══════════════════════════════════════════════════════════════
          LIVE CAPACITY & TRACKER SECTION
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-20 overflow-hidden transition-all duration-300"
        style={{
          background: darkMode
            ? 'linear-gradient(180deg, #0d0000 0%, #150000 100%)'
            : 'linear-gradient(180deg, #e2e8f0 0%, #f1f5f9 100%)'
        }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <BloodBagTracker />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FEATURES SECTION
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-28 overflow-hidden transition-all duration-300"
        style={{
          background: darkMode
            ? 'linear-gradient(180deg, #150000 0%, #0a0000 100%)'
            : 'linear-gradient(180deg, #e2e8f0 0%, #f1f5f9 100%)'
        }}
      >
        {/* Background radial glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[130px]"
            style={{
              background: darkMode
                ? 'radial-gradient(circle, rgba(220,38,38,0.15), transparent)'
                : 'radial-gradient(circle, rgba(244,63,94,0.08), transparent)'
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4">
          <div className="text-center mb-18">
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-primary-500 mb-4
                            border border-primary-200 bg-primary-50 dark:border-red-900/60 dark:bg-transparent rounded-full px-4 py-1.5">
              Platform Features
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-4">
              Why{' '}
              <span className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(135deg, #ff8787, #dc2626, #991b1b)' }}>
                BloodFinder?
              </span>
            </h2>
            <p className="text-slate-600 dark:text-gray-400 max-w-xl mx-auto text-lg">
              A production-grade emergency platform — built for speed, trust, and scale across India.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => <FeatureCard key={f.title} f={f} index={i} />)}
          </div>
        </div>
      </section>



      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-28 overflow-hidden transition-all duration-300"
        style={{
          background: darkMode
            ? 'linear-gradient(180deg, #110000 0%, #0d0000 100%)'
            : 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)'
        }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-primary-500 mb-4
                            border border-primary-200 bg-primary-50 dark:border-red-900/60 dark:bg-transparent rounded-full px-4 py-1.5">
              Simple Process
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-4">How It Works</h2>
            <p className="text-slate-500 dark:text-gray-500 max-w-lg mx-auto">From registration to saving a life — four simple steps.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-[52px] left-[12.5%] right-[12.5%] h-px"
              style={{ background: 'linear-gradient(90deg, #dc2626, #f87171, #dc2626)', opacity: 0.3 }}
            />
            {steps.map((item, i) => <StepCard key={item.step} item={item} index={i} />)}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-28 overflow-hidden transition-all duration-300"
        style={{
          background: darkMode
            ? 'linear-gradient(180deg, #0d0000 0%, #100000 100%)'
            : 'linear-gradient(180deg, #e2e8f0 0%, #f1f5f9 100%)'
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: darkMode ? 'linear-gradient(90deg, transparent, rgba(220,38,38,0.4), transparent)' : 'linear-gradient(90deg, transparent, rgba(244,63,94,0.15), transparent)' }} />

        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-primary-500 mb-4
                            border border-primary-200 bg-primary-50 dark:border-red-900/60 dark:bg-transparent rounded-full px-4 py-1.5">
              Real Stories
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-4">
              Trusted by{' '}
              <span className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(135deg, #ff8787, #dc2626)' }}>
                Heroes
              </span>
            </h2>
            <p className="text-slate-600 dark:text-gray-400 max-w-lg mx-auto">
              From ICU doctors to first-time donors — hear from the people BloodFinder has impacted.
            </p>
          </div>

          <TestimonialsCarousel />
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(220,38,38,0.4), transparent)' }} />
      </section>

      {/* ══════════════════════════════════════════════════════════════
          DONOR TIERS / GAMIFICATION PREVIEW
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-24 overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #100000 0%, #0d0000 100%)' }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-red-500 mb-4
                            border border-red-900/60 rounded-full px-4 py-1.5">
              Gamification
            </div>
            <h2 className="text-4xl font-black text-white mb-3">Earn Your Badge</h2>
            <p className="text-gray-400 max-w-md mx-auto">Donate, earn points, and climb the ranks. Every donation unlocks a new level.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { badge: '🥉', level: 'Bronze', donations: '1+', color: 'from-amber-100 to-amber-50/20 dark:from-amber-900/40 dark:to-stone-900/40', border: 'border-amber-200 dark:border-amber-800/40', text: 'text-amber-800 dark:text-amber-400' },
              { badge: '🥈', level: 'Silver', donations: '3+', color: 'from-slate-100 to-slate-50/20 dark:from-slate-800/40 dark:to-gray-900/40', border: 'border-slate-300 dark:border-slate-600/40', text: 'text-slate-800 dark:text-slate-300' },
              { badge: '🥇', level: 'Gold', donations: '6+', color: 'from-yellow-100 to-yellow-50/20 dark:from-yellow-900/40 dark:to-amber-900/40', border: 'border-yellow-300 dark:border-yellow-700/40', text: 'text-yellow-850 dark:text-yellow-400' },
              { badge: '💎', level: 'Platinum', donations: '12+', color: 'from-cyan-100 to-cyan-50/20 dark:from-cyan-900/30 dark:to-blue-900/30', border: 'border-cyan-200 dark:border-cyan-700/40', text: 'text-cyan-800 dark:text-cyan-400' },
              { badge: '🦸', level: 'Life Saver', donations: '20+', color: 'from-rose-100 to-rose-50/20 dark:from-red-900/50 dark:to-rose-900/40', border: 'border-rose-300 dark:border-red-600/50', text: 'text-rose-800 dark:text-red-400' },
            ].map((tier, i) => (
              <div
                key={tier.level}
                className={`relative rounded-2xl p-5 text-center border ${tier.border} bg-gradient-to-b ${tier.color}
                             hover:scale-105 transition-all duration-300 cursor-default
                             hover:shadow-[0_0_30px_rgba(244,63,94,0.15)]`}
              >
                <div className="text-4xl mb-3">{tier.badge}</div>
                <div className={`font-black text-sm ${tier.text} mb-1`}>{tier.level}</div>
                <div className="text-slate-500 dark:text-gray-500 text-xs">{tier.donations} Donations</div>
                {tier.level === 'Life Saver' && (
                  <div className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                    ELITE
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FINAL CTA BANNER
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative py-32 overflow-hidden text-center transition-all duration-300"
        style={{
          background: darkMode
            ? 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(140,0,0,0.65) 0%, #050000 70%)'
            : 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(253,164,175,0.4) 0%, #f8fafc 70%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: darkMode
              ? 'linear-gradient(135deg, #0d0000 0%, #1e0000 50%, #0d0000 100%)'
              : 'linear-gradient(135deg, #f8fafc 0%, #fff1f2 50%, #f8fafc 100%)',
          }}
        />

        {/* Animated particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full animate-blood-float"
              style={{
                width: 4 + Math.random() * 8,
                height: 4 + Math.random() * 8,
                background: darkMode ? `rgba(220,38,38,${0.2 + Math.random() * 0.3})` : `rgba(244,63,94,${0.25 + Math.random() * 0.25})`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: darkMode
              ? `radial-gradient(circle at 20% 50%, rgba(220,38,38,0.18) 0%, transparent 55%),
                 radial-gradient(circle at 80% 50%, rgba(185,28,28,0.15) 0%, transparent 55%)`
              : `radial-gradient(circle at 20% 50%, rgba(244,63,94,0.1) 0%, transparent 55%),
                 radial-gradient(circle at 80% 50%, rgba(244,63,94,0.08) 0%, transparent 55%)`,
          }}
        />

        <div className="relative max-w-4xl mx-auto px-4">
          <div
            className="text-8xl mb-6 inline-block"
            style={{ animation: 'heartbeat 1.4s ease-in-out infinite', filter: 'drop-shadow(0 0 20px rgba(239,68,68,0.6))' }}
          >
            🩸
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6 leading-tight">
            Ready to Save a Life{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #ff8787, #dc2626, #ffb3b3)' }}
            >
              Today?
            </span>
          </h2>
          <p className="text-slate-600 dark:text-gray-400 mb-12 text-xl max-w-xl mx-auto leading-relaxed">
            Join <span className="text-slate-900 dark:text-white font-bold">50,000+</span> verified donors across India.
            Every unit of blood can save up to <span className="text-primary-600 dark:text-red-400 font-bold">3 lives</span>.
          </p>

          <div className="flex flex-wrap justify-center gap-5">
            <Link
              to="/register"
              id="cta-join"
              className="group relative inline-flex items-center gap-3 px-12 py-5 rounded-xl font-bold text-white
                         text-lg transition-all duration-300 hover:scale-105
                         hover:shadow-[0_0_60px_rgba(220,38,38,0.65)] overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 60%, #7f1d1d 100%)' }}
            >
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)', animation: 'shimmer-sweep 1.5s ease infinite' }} />
              <Heart className="w-6 h-6 group-hover:animate-ping" />
              Join BloodFinder
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </Link>
            <Link
              to="/about"
              id="cta-learn"
              className="inline-flex items-center gap-2 px-10 py-5 rounded-xl font-bold text-lg
                         text-slate-600 border-2 border-slate-350 hover:border-primary-500
                         hover:text-slate-900 hover:bg-slate-900/5 transition-all duration-300
                         dark:text-gray-300 dark:border-gray-700 dark:hover:border-red-700/60 dark:hover:text-white dark:hover:bg-red-950/30"
            >
              <Globe className="w-5 h-5" />
              Learn More
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex flex-wrap justify-center items-center gap-6 mt-12 text-sm text-slate-500 dark:text-gray-600">
            <div className="flex -space-x-2">
              {['👨‍⚕️', '👩‍⚕️', '🧑‍⚕️', '👩', '👨'].map((e, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-200 dark:border-gray-900 flex items-center justify-center text-sm bg-slate-100 dark:bg-gray-800">{e}</div>
              ))}
            </div>
            <span><span className="text-slate-900 dark:text-white font-bold">50,000+</span> donors have already joined</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
