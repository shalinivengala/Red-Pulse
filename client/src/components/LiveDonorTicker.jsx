import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const FEED_ITEMS = [
  { city: 'Mumbai', type: 'O+', action: 'donated', name: 'Rahul M.', time: '2m ago', units: 1 },
  { city: 'Delhi', type: 'AB-', action: 'needed urgently', name: 'Priya S.', time: '4m ago', units: 2 },
  { city: 'Bangalore', type: 'B+', action: 'donated', name: 'Kiran R.', time: '6m ago', units: 1 },
  { city: 'Chennai', type: 'A-', action: 'needed urgently', name: 'Anita K.', time: '8m ago', units: 3 },
  { city: 'Hyderabad', type: 'O-', action: 'donated', name: 'Suresh P.', time: '10m ago', units: 1 },
  { city: 'Pune', type: 'AB+', action: 'donated', name: 'Meera T.', time: '12m ago', units: 2 },
  { city: 'Kolkata', type: 'B-', action: 'needed urgently', name: 'Arjun D.', time: '15m ago', units: 1 },
  { city: 'Ahmedabad', type: 'A+', action: 'donated', name: 'Nisha G.', time: '18m ago', units: 1 },
  { city: 'Jaipur', type: 'O+', action: 'donated', name: 'Vijay M.', time: '22m ago', units: 2 },
  { city: 'Lucknow', type: 'AB-', action: 'needed urgently', name: 'Pooja V.', time: '25m ago', units: 1 },
  { city: 'Surat', type: 'B+', action: 'donated', name: 'Dev R.', time: '28m ago', units: 1 },
  { city: 'Nagpur', type: 'A-', action: 'donated', name: 'Sheela B.', time: '30m ago', units: 3 },
];

const LiveDonorTicker = () => {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const { darkMode } = useTheme();

  const items = [...FEED_ITEMS, ...FEED_ITEMS]; // duplicate for seamless loop

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-rose-200 dark:border-red-900/40 bg-white/60 dark:bg-black/40 backdrop-blur-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Left/right fade masks */}
      <div
        className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
        style={{ background: darkMode ? 'linear-gradient(90deg, rgba(13,0,0,0.9), transparent)' : 'linear-gradient(90deg, rgba(255,255,255,0.95), transparent)' }}
      />
      <div
        className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
        style={{ background: darkMode ? 'linear-gradient(-90deg, rgba(13,0,0,0.9), transparent)' : 'linear-gradient(-90deg, rgba(255,255,255,0.95), transparent)' }}
      />

      {/* Live badge */}
      <div className="absolute top-2 left-4 z-20 flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
        </span>
        <span className="text-[10px] font-bold text-rose-600 dark:text-red-400 uppercase tracking-widest">Live Feed</span>
      </div>

      <div
        ref={trackRef}
        className="flex items-center gap-4 py-4 pt-6"
        style={{
          animation: paused ? 'none' : 'ticker-scroll 45s linear infinite',
          width: 'max-content',
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border whitespace-nowrap text-xs transition-colors"
            style={{
              borderColor: item.action.includes('needed') 
                ? (darkMode ? 'rgba(239,68,68,0.5)' : 'rgba(239,68,68,0.35)') 
                : (darkMode ? 'rgba(34,197,94,0.35)' : 'rgba(34,197,94,0.2)'),
              background: item.action.includes('needed') 
                ? (darkMode ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.04)') 
                : (darkMode ? 'rgba(34,197,94,0.06)' : 'rgba(34,197,94,0.03)'),
            }}
          >
            <span
              className="font-black text-sm px-1.5 py-0.5 rounded-md"
              style={{
                background: 'linear-gradient(135deg, #e11d48, #be123c)',
                color: '#fff',
                textShadow: '0 0 8px rgba(255,100,100,0.5)',
                fontSize: 11,
              }}
            >
              {item.type}
            </span>
            <span className="text-slate-600 dark:text-gray-300">
              <span className="text-slate-900 dark:text-white font-semibold">{item.name}</span>
              {' '}<span className={item.action.includes('needed') ? 'text-rose-600 dark:text-red-400 font-medium' : 'text-green-600 dark:text-green-400 font-medium'}>{item.action}</span>
              {' '}in <span className="text-slate-800 dark:text-gray-200">{item.city}</span>
            </span>
            <span className="text-slate-400 dark:text-gray-650 text-[10px]">{item.time}</span>
            {item.action.includes('needed') && (
              <span className="text-rose-600 dark:text-red-500 text-[10px] font-bold animate-pulse">🚨 URGENT</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveDonorTicker;
