import { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Dr. Sunita Patel',
    role: 'Senior Hematologist, AIIMS Delhi',
    avatar: '👩‍⚕️',
    rating: 5,
    text: "BloodFinder has transformed emergency response in our ICU. Within 8 minutes of a critical O- request, we had 3 eligible donors on their way. This platform is literally saving lives every day.",
    highlight: 'O- blood found in 8 minutes',
    bgAccent: 'from-red-900/30 to-rose-900/20',
  },
  {
    name: 'Arjun Sharma',
    role: 'Verified Donor • 6 Donations',
    avatar: '🦸‍♂️',
    rating: 5,
    text: "I donated blood 6 times through BloodFinder. The notification system is incredible — I get alerted when someone nearby needs my blood group. It feels amazing to know I've helped 6 families.",
    highlight: '6 lives impacted',
    bgAccent: 'from-orange-900/20 to-red-900/30',
  },
  {
    name: 'Meera Krishnan',
    role: 'Blood Bank Manager, Apollo Hospitals',
    avatar: '🏥',
    rating: 5,
    text: "The AI inventory prediction feature saved us during the festival season. It predicted a B+ shortage 3 weeks in advance, giving us time to run a drive. The heatmap is invaluable for our planning.",
    highlight: '3-week advance shortage prediction',
    bgAccent: 'from-pink-900/20 to-red-900/30',
  },
  {
    name: 'Rajiv Nair',
    role: 'AB+ Recipient • Thalassemia Patient',
    avatar: '🙏',
    rating: 5,
    text: "As a thalassemia patient needing transfusions every 3 weeks, BloodFinder has been a lifeline. The donor tracking feature means I can see my donor arriving in real time. No more anxiety.",
    highlight: 'Regular transfusion support',
    bgAccent: 'from-red-900/30 to-rose-900/20',
  },
  {
    name: 'Priya Desai',
    role: 'NGO Coordinator, Blood Warriors India',
    avatar: '💪',
    rating: 5,
    text: "We organized 12 blood camps using BloodFinder's camp finder and gamification. Donor turnout increased 340% compared to last year. The leaderboard made it fun and competitive!",
    highlight: '340% increase in donor turnout',
    bgAccent: 'from-rose-900/20 to-red-900/30',
  },
];

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(s => (
      <svg key={s} className="w-4 h-4" viewBox="0 0 20 20" fill={s <= rating ? '#f59e0b' : '#374151'}>
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const TestimonialsCarousel = () => {
  const [active, setActive] = useState(0);
  const [animDir, setAnimDir] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const { darkMode } = useTheme();

  const go = useCallback((dir) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setAnimDir(dir);
    setTimeout(() => {
      setActive(a => (a + dir + TESTIMONIALS.length) % TESTIMONIALS.length);
      setIsAnimating(false);
    }, 320);
  }, [isAnimating]);

  // Testimonials only change on user click now to avoid unexpected automatic changes
  const t = TESTIMONIALS[active];

  return (
    <div className="relative max-w-4xl mx-auto">
      {/* Main card */}
      <div
        className={`relative rounded-2xl overflow-hidden border border-slate-250 dark:border-white/10 p-8 md:p-10 transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}
        style={{
          background: darkMode
            ? 'linear-gradient(135deg, rgba(20,0,0,0.9), rgba(40,0,0,0.8))'
            : 'linear-gradient(135deg, #ffffff, #f8fafc)',
          boxShadow: darkMode
            ? '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(220,38,38,0.15)'
            : '0 20px 40px rgba(0,0,0,0.05), 0 0 0 1px rgba(244,63,94,0.1)',
        }}
      >
        {/* Gradient accent */}
        <div className={`absolute inset-0 bg-gradient-to-br ${t.bgAccent} pointer-events-none opacity-20 dark:opacity-100`} />

        {/* Quote icon */}
        <div className="absolute top-6 right-8 opacity-10">
          <Quote className="w-16 h-16 text-rose-500" />
        </div>

        <div className="relative">
          <div className="flex items-start gap-5 mb-6">
            {/* Avatar */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 border border-slate-200 dark:border-white/10"
              style={{ background: darkMode ? 'radial-gradient(circle, rgba(120,0,0,0.6), rgba(40,0,0,0.9))' : 'radial-gradient(circle, rgba(254,205,211,0.5), rgba(244,63,94,0.1))' }}
            >
              {t.avatar}
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-lg leading-tight">{t.name}</div>
              <div className="text-slate-500 dark:text-gray-400 text-sm mt-0.5">{t.role}</div>
              <div className="mt-1.5">
                <StarRating rating={t.rating} />
              </div>
            </div>
          </div>

          {/* Highlight badge */}
          <div
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-4 border"
            style={{
              background: darkMode ? 'rgba(220,38,38,0.15)' : 'rgba(244,63,94,0.08)',
              borderColor: darkMode ? 'rgba(220,38,38,0.4)' : 'rgba(244,63,94,0.25)',
              color: darkMode ? '#fca5a5' : '#be123c',
            }}
          >
            ⭐ {t.highlight}
          </div>

          <p className="text-slate-700 dark:text-gray-200 text-base leading-relaxed italic">
            "{t.text}"
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={() => go(-1)}
          className="p-2.5 rounded-xl border border-white/10 hover:border-red-600/50 hover:bg-red-950/40 transition-all duration-200 text-gray-400 hover:text-white"
          id="testimonial-prev"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Dots */}
        <div className="flex gap-2">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => { setAnimDir(i > active ? 1 : -1); setActive(i); }}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === active ? 24 : 8,
                height: 8,
                background: i === active ? '#dc2626' : 'rgba(220,38,38,0.3)',
              }}
              id={`testimonial-dot-${i}`}
            />
          ))}
        </div>

        <button
          onClick={() => go(1)}
          className="p-2.5 rounded-xl border border-white/10 hover:border-red-600/50 hover:bg-red-950/40 transition-all duration-200 text-gray-400 hover:text-white"
          id="testimonial-next"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Mini preview cards */}
      <div className="hidden lg:flex justify-center gap-3 mt-6">
        {TESTIMONIALS.map((item, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 text-xs ${
              i === active
                ? 'border-red-600/60 bg-red-950/40 text-white'
                : 'border-white/5 bg-white/3 text-gray-500 hover:border-white/15'
            }`}
          >
            <span>{item.avatar}</span>
            <span className="font-medium">{item.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TestimonialsCarousel;
