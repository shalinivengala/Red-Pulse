import { useState, useEffect, useRef } from 'react';
import { Shield, Zap, RefreshCw, Terminal } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const LOGS = [
  '🚨 Emergency SOS signal intercepted from Cooper Hospital, Mumbai',
  '🛰️ Querying donor database via Haversine geolocation engine...',
  '🔎 Active search radius: 5.0 km',
  '🤖 Scoring eligibility: KYC, blood group compatibility, donation cooldown...',
  '✔️ Compatible blood groups found: A+, A-, O+, O-',
  '🟢 Pinging 14 qualified donors in direct range...',
  '📱 Push notifications broadcast to donor app instances...',
  '🤝 Match found: Donor Rohan S. (A+, 1.4 km) accepted the request',
  '⛓️ Minting proof-of-donation receipt on Polygon testnet...',
  '📦 Block written successfully: txn_0x892ba4... (Block #19482)',
  '📍 Live GPS coordinates synced: ETA 9 mins',
  '🚨 Emergency SOS signal intercepted from Fortis Hospital, Delhi',
  '🛰️ Querying donor database...',
  '🔎 Active search radius: 3.5 km',
  '🤖 Scoring eligibility...',
  '✔️ Compatible blood groups found: O- (Universal)',
  '🟢 Pinging 6 qualified universal donors...',
  '🤝 Match found: Donor Priya M. (O-, 2.2 km) accepted',
  '⛓️ Minting Polygon receipt: txn_0x7b3cc9... (Block #19483)',
];

const DONOR_DOTS = [
  { angle: 0.2, dist: 0.35, group: 'A+' },
  { angle: 1.1, dist: 0.65, group: 'O-' },
  { angle: 2.3, dist: 0.25, group: 'B+' },
  { angle: 3.5, dist: 0.75, group: 'AB+' },
  { angle: 4.8, dist: 0.45, group: 'O+' },
  { angle: 5.6, dist: 0.55, group: 'A-' },
];

const AIMatchingRadar = () => {
  const { darkMode } = useTheme();
  const [logsList, setLogsList] = useState([]);
  const [radarDots, setRadarDots] = useState([]);
  const [pulseRadius, setPulseRadius] = useState(0);
  const terminalEndRef = useRef(null);

  // Auto-typing terminal log effects
  useEffect(() => {
    let logIndex = 0;
    const addLog = () => {
      setLogsList(prev => {
        const updated = [...prev, LOGS[logIndex]];
        if (updated.length > 35) updated.shift();
        return updated;
      });
      logIndex = (logIndex + 1) % LOGS.length;
    };

    // Initial logs load
    for (let i = 0; i < 4; i++) {
      addLog();
    }

    const interval = setInterval(addLog, 4000);
    return () => clearInterval(interval);
  }, []);

  // Scroll terminal logs to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logsList]);

  // Pulse ring animation
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseRadius(prev => (prev >= 100 ? 0 : prev + 1.5));
    }, 35);
    return () => clearInterval(interval);
  }, []);

  // Periodically flash dots as "scanned"
  useEffect(() => {
    const interval = setInterval(() => {
      setRadarDots(
        DONOR_DOTS.map(dot => ({
          ...dot,
          active: Math.random() > 0.3,
        }))
      );
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 overflow-hidden">
      {/* Absolute design accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-900/15 rounded-full blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <h3 className="text-white font-bold tracking-wide text-sm md:text-base">AI Matching Radar</h3>
        </div>
        <span className="text-[10px] font-bold text-red-400 bg-red-950/40 border border-red-900/50 px-2 py-0.5 rounded-full flex items-center gap-1">
          <Shield className="w-3 h-3 text-red-500" /> SECURE LEDGER
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Radar Circular Visual */}
        <div className="flex items-center justify-center">
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-red-900/30 flex items-center justify-center bg-red-950/5">
            
            {/* Outer scale lines */}
            <div className="absolute inset-2 rounded-full border border-red-950/20" />
            <div className="absolute inset-8 rounded-full border border-red-900/20" />
            <div className="absolute inset-16 rounded-full border border-red-900/30" />
            <div className="absolute inset-24 rounded-full border border-red-900/40" />

            {/* Pulsing ring */}
            <div
              className="absolute rounded-full border border-red-500/20 pointer-events-none"
              style={{
                width: `${pulseRadius}%`,
                height: `${pulseRadius}%`,
                opacity: (100 - pulseRadius) / 100,
                transition: 'width 0.1s linear, height 0.1s linear',
              }}
            />

            {/* Sweep radar arm (CSS Rotate) */}
            <div
              className="absolute top-1/2 left-1/2 w-[50%] h-[50%] origin-top-left border-t border-red-500/35 pointer-events-none"
              style={{
                background: 'linear-gradient(to bottom, rgba(220,38,38,0.18), transparent 75%)',
                transform: 'translate(-0%, -0%)',
                animation: 'rotate-slow 5s linear infinite',
              }}
            />

            {/* Crosshairs */}
            <div className="absolute inset-y-0 left-1/2 w-px bg-red-900/20 pointer-events-none" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-red-900/20 pointer-events-none" />

            {/* Radar dots representing matched donors */}
            {radarDots.map((dot, i) => {
              const xOffset = Math.cos(dot.angle) * dot.dist * 110;
              const yOffset = Math.sin(dot.angle) * dot.dist * 110;
              return (
                <div
                  key={i}
                  className="absolute flex items-center justify-center transition-all duration-700"
                  style={{
                    transform: `translate(${xOffset}px, ${yOffset}px)`,
                  }}
                >
                  <span
                    className={`absolute inline-flex rounded-full h-3 w-3 ${
                      dot.active ? 'bg-red-500 animate-ping opacity-75' : 'bg-red-800/25'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      dot.active ? 'bg-red-500 shadow-[0_0_12px_#ff4444]' : 'bg-red-800'
                    }`}
                  />
                  {dot.active && (
                    <span className="absolute -bottom-4 text-[8px] font-black text-white bg-black/85 border border-red-800/40 rounded px-1 scale-90">
                      {dot.group}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Center scanner */}
            <div className="relative w-6 h-6 rounded-full bg-red-600 flex items-center justify-center shadow-[0_0_20px_#ef4444] animate-pulse">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>

        {/* Real-time Ledger / Signal Console */}
        <div className="flex flex-col h-64 border border-white/10 bg-black/60 rounded-xl overflow-hidden text-[11px] font-mono leading-relaxed">
          {/* Console Header */}
          <div className="bg-white/5 border-b border-white/10 px-3 py-2 flex items-center gap-1.5 text-gray-400">
            <Terminal className="w-3.5 h-3.5 text-red-500" />
            <span>AI MATCH ENGINE CONSOLE</span>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[9px]">LIVE FEED</span>
            </div>
          </div>

          {/* Console Log Lines */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 custom-scrollbar">
            {logsList.map((log, index) => {
              const isSOS = log.startsWith('🚨');
              const isSuccess = log.includes('Match found') || log.includes('synced');
              const isChain = log.startsWith('⛓️') || log.includes('Block');
              let colorClass = 'text-gray-300';
              if (isSOS) colorClass = 'text-red-400 font-bold';
              else if (isSuccess) colorClass = 'text-green-400 font-semibold';
              else if (isChain) colorClass = 'text-cyan-400';

              return (
                <div key={index} className={`transition-opacity duration-300 ${colorClass}`}>
                  {log}
                </div>
              );
            })}
            <div ref={terminalEndRef} />
          </div>

          {/* Console Footer Status */}
          <div className="bg-red-950/20 border-t border-white/5 px-3 py-1.5 flex items-center text-[10px] text-gray-500 font-semibold">
            <RefreshCw className="w-2.5 h-2.5 mr-1.5 text-red-500 animate-spin" />
            <span>MATCH TUNNEL: SECURE PORT 8083</span>
            <span className="ml-auto">LATENCY: 18ms</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIMatchingRadar;
