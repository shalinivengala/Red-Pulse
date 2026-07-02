import { useEffect, useRef, useState } from 'react';
import { Database, ShieldAlert, Award, ChevronRight } from 'lucide-react';

const BloodBagTracker = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [capacity, setCapacity] = useState(78);
  const [selectedBag, setSelectedBag] = useState('O+');

  // Blood group capacities
  const bagOptions = {
    'O+': { percent: 84, volume: '14,820 Liters', status: 'Optimal', color: '#dc2626' },
    'O-': { percent: 42, volume: '4,105 Liters', status: 'CRITICAL SHORTER', color: '#ef4444' },
    'A+': { percent: 76, volume: '9,250 Liters', status: 'Optimal', color: '#be123c' },
    'B+': { percent: 91, volume: '11,480 Liters', status: 'Full', color: '#991b1b' },
    'AB+': { percent: 88, volume: '5,840 Liters', status: 'Optimal', color: '#be123c' },
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let animationId;
    let W = canvas.width = 160;
    let H = canvas.height = 240;

    let phase = 0;
    let sloshIntensity = 1.0;
    let targetSlosh = 1.0;

    // Sloshing logic: increase wave height when hover is active
    const tick = () => {
      animationId = requestAnimationFrame(tick);
      
      // Interpolate slosh intensity
      targetSlosh = hovered ? 2.5 : 1.0;
      sloshIntensity += (targetSlosh - sloshIntensity) * 0.08;
      
      ctx.clearRect(0, 0, W, H);
      
      // Calculate fill level position on canvas (fill percent determines height)
      const currentPercent = bagOptions[selectedBag]?.percent || capacity;
      const fillHeight = H * (currentPercent / 100);
      const waterY = H - fillHeight;

      phase += 0.05 * sloshIntensity;

      // Draw background wave (darker blood red)
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x++) {
        // Sine wave calculations
        const y = waterY + Math.sin(x * 0.035 + phase) * 6 * sloshIntensity;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = 'rgba(125, 0, 5, 0.95)';
      ctx.fill();

      // Draw foreground wave (lighter blood red with sheen)
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x++) {
        const y = waterY + Math.sin(x * 0.045 - phase + Math.PI) * 4 * sloshIntensity;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = 'rgba(210, 15, 25, 0.88)';
      ctx.fill();

      // Draw glossy reflection on top of waves
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.beginPath();
      ctx.ellipse(35, waterY + 15, 15, 6, Math.PI / 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fill();
      ctx.restore();
    };

    tick();

    return () => cancelAnimationFrame(animationId);
  }, [hovered, selectedBag, capacity]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md p-6 overflow-hidden flex flex-col md:flex-row gap-8 items-center"
    >
      {/* Background accents */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-transparent pointer-events-none" />

      {/* Column 1: The Blood Bag visualization */}
      <div className="relative flex flex-col items-center justify-center flex-shrink-0">
        
        {/* Hanger Bracket Hook */}
        <div className="w-16 h-3 bg-neutral-700/60 dark:bg-stone-850/60 rounded-t-lg border-t border-x border-white/10 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-black/40 border border-white/10 -mt-1" />
        </div>

        {/* Clear Plastic Clinical Blood Bag Outline */}
        <div className="relative w-44 h-64 border border-white/20 rounded-b-[40px] rounded-t-[14px] bg-white/[0.03] backdrop-blur-[1px] shadow-2xl p-1 flex items-center justify-center">
          
          {/* Internal Bag Mask */}
          <div className="relative w-full h-full rounded-b-[36px] rounded-t-[10px] overflow-hidden bg-black/10">
            {/* The Sloshing Canvas representing Liquid */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
            
            {/* Volume scale markers */}
            <div className="absolute left-2.5 top-0 bottom-0 flex flex-col justify-between py-6 text-[8px] font-mono text-white/50 select-none pointer-events-none">
              <div>— 500ml</div>
              <div>— 400ml</div>
              <div>— 300ml</div>
              <div>— 200ml</div>
              <div>— 100ml</div>
            </div>

            {/* Central Specimen Labels on plastic bag */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
              <div className="bg-white/90 dark:bg-neutral-900/90 text-neutral-800 dark:text-white border border-white/25 px-2.5 py-1.5 rounded-lg shadow-md max-w-[100px]">
                <div className="text-2xl font-black leading-none">{selectedBag}</div>
                <div className="text-[7px] font-bold tracking-widest text-red-500 uppercase mt-0.5">RH Positive</div>
                <div className="text-[8px] font-mono font-bold border-t border-neutral-300 dark:border-neutral-700 mt-1 pt-0.5">
                  {bagOptions[selectedBag]?.percent}% Vol
                </div>
              </div>
            </div>
          </div>
          
          {/* Vertical gloss sheen lines for realistic plastic shine */}
          <div className="absolute inset-y-0 right-4 w-1 bg-white/10 rounded-full blur-[0.5px] pointer-events-none" />
          <div className="absolute top-4 bottom-10 left-3 w-1.5 bg-white/5 rounded-full pointer-events-none" />
        </div>

        {/* Bag Tube Attachment at the bottom */}
        <div className="w-6 h-6 bg-stone-700/60 rounded-b-md border-x border-b border-white/10 flex flex-col items-center">
          <div className="w-1.5 h-12 bg-red-600/40 rounded-full border border-red-500/20" />
        </div>
      </div>

      {/* Column 2: Statistics & Controls */}
      <div className="flex-1 space-y-5 relative z-10 w-full">
        <div>
          <span className="text-[10px] font-black tracking-[0.2em] text-red-500 uppercase flex items-center gap-1.5 mb-1">
            <Database className="w-3.5 h-3.5" /> LIVE INVENTORY STATUS
          </span>
          <h3 className="text-xl md:text-2xl font-black text-white">Active Blood Reserves</h3>
          <p className="text-gray-400 text-sm leading-relaxed mt-1">
            Real-time tracking of blood inventory across cooperating blood banks and hospitals. Select a group to inspect capacity level.
          </p>
        </div>

        {/* Blood Group Toggles */}
        <div className="flex flex-wrap gap-2">
          {Object.keys(bagOptions).map(group => {
            const isSelected = group === selectedBag;
            const isCritical = bagOptions[group].percent < 50;
            return (
              <button
                key={group}
                onClick={() => setSelectedBag(group)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all duration-300 border
                  ${
                    isSelected
                      ? 'bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.45)]'
                      : 'bg-white/5 hover:bg-white/10 border-white/5 text-gray-300 hover:text-white'
                  }`}
              >
                {group} {isCritical && '⚠️'}
              </button>
            );
          })}
        </div>

        {/* Selected Inventory Info */}
        <div className="p-4 rounded-xl border border-white/8 bg-white/[0.02] space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400 font-medium">Volumetric Stock:</span>
            <span className="text-white font-black">{bagOptions[selectedBag]?.volume}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400 font-medium">Alert Status:</span>
            <span
              className={`font-black uppercase tracking-wider text-xs px-2 py-0.5 rounded
                ${
                  bagOptions[selectedBag]?.percent < 50
                    ? 'text-red-400 bg-red-950/40 border border-red-900/50'
                    : 'text-green-400 bg-green-950/40 border border-green-900/50'
                }`}
            >
              {bagOptions[selectedBag]?.status}
            </span>
          </div>

          {/* Mini progress bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-gray-500">
              <span>RESERVE LEVEL</span>
              <span>{bagOptions[selectedBag]?.percent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-500 ease-out"
                style={{ width: `${bagOptions[selectedBag]?.percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* SOS Prompt */}
        {bagOptions[selectedBag]?.percent < 50 && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-350">
            <ShieldAlert className="w-4.5 h-4.5 text-red-400 mt-0.5 flex-shrink-0 animate-bounce" />
            <div>
              <strong>Critical Deficit Alert:</strong> O- blood is currently low in Mumbai & Delhi regional hubs. Eligible universal donors are requested to schedule a donation.
            </div>
          </div>
        )}

        <button
          onClick={() => alert(`Redirecting to live stock tracking grid...`)}
          className="group inline-flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
        >
          View detailed city-wise audits <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default BloodBagTracker;
