import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

// Blood compatibility data
const COMPAT = {
  'O-':  { canDonateTo: ['O-','O+','A-','A+','B-','B+','AB-','AB+'], canReceiveFrom: ['O-'] },
  'O+':  { canDonateTo: ['O+','A+','B+','AB+'], canReceiveFrom: ['O-','O+'] },
  'A-':  { canDonateTo: ['A-','A+','AB-','AB+'], canReceiveFrom: ['O-','A-'] },
  'A+':  { canDonateTo: ['A+','AB+'], canReceiveFrom: ['O-','O+','A-','A+'] },
  'B-':  { canDonateTo: ['B-','B+','AB-','AB+'], canReceiveFrom: ['O-','B-'] },
  'B+':  { canDonateTo: ['B+','AB+'], canReceiveFrom: ['O-','O+','B-','B+'] },
  'AB-': { canDonateTo: ['AB-','AB+'], canReceiveFrom: ['O-','A-','B-','AB-'] },
  'AB+': { canDonateTo: ['AB+'], canReceiveFrom: ['O-','O+','A-','A+','B-','B+','AB-','AB+'] },
};

const ALL_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const ANGLE_MAP = {};
ALL_TYPES.forEach((t, i) => {
  ANGLE_MAP[t] = (i / 8) * Math.PI * 2 - Math.PI / 2;
});

const BADGES = {
  'O-':  { label: 'Universal Donor', color: '#dc2626', glow: 'rgba(220,38,38,0.6)' },
  'AB+': { label: 'Universal Receiver', color: '#7c3aed', glow: 'rgba(124,58,237,0.6)' },
};

const BloodCompatibilityWheel = () => {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const rotRef = useRef(0);
  const { darkMode } = useTheme();

  const active = hovered || selected;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame = 0;

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);
      frame++;
      rotRef.current += 0.004;
      const rot = rotRef.current;

      const W = canvas.width = canvas.offsetWidth;
      const H = canvas.height = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2, cy = H / 2;
      const outerR = Math.min(W, H) * 0.38;

      // Background orbit rings
      [0.55, 0.75, 1.0].forEach((rFrac, ri) => {
        const r = outerR * rFrac;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220,38,38,${0.06 + ri * 0.03})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Connection lines between compatible types
      if (active && COMPAT[active]) {
        const srcAngle = ANGLE_MAP[active];
        const srcX = cx + outerR * Math.cos(srcAngle);
        const srcY = cy + outerR * Math.sin(srcAngle);

        COMPAT[active].canDonateTo.forEach(target => {
          if (target === active) return;
          const tAngle = ANGLE_MAP[target];
          const tx = cx + outerR * Math.cos(tAngle);
          const ty = cy + outerR * Math.sin(tAngle);

          const lineG = ctx.createLinearGradient(srcX, srcY, tx, ty);
          lineG.addColorStop(0, 'rgba(220,38,38,0.8)');
          lineG.addColorStop(0.5, 'rgba(255,100,100,0.4)');
          lineG.addColorStop(1, 'rgba(180,38,38,0.6)');
          ctx.beginPath();
          ctx.moveTo(srcX, srcY);
          ctx.quadraticCurveTo(cx, cy, tx, ty);
          ctx.strokeStyle = lineG;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Animated dot on line
          const t2 = (frame % 90) / 90;
          const mx = (1-t2)*(1-t2)*srcX + 2*(1-t2)*t2*cx + t2*t2*tx;
          const my = (1-t2)*(1-t2)*srcY + 2*(1-t2)*t2*cy + t2*t2*ty;
          ctx.beginPath();
          ctx.arc(mx, my, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ff4444';
          ctx.fill();
        });
      }

      // Center glow
      const centerG = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR * 0.28);
      centerG.addColorStop(0, active ? 'rgba(220,38,38,0.18)' : 'rgba(120,0,0,0.08)');
      centerG.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = centerG;
      ctx.fill();

      // Blood group nodes
      ALL_TYPES.forEach((type, i) => {
        const angle = ANGLE_MAP[type];
        const nx = cx + outerR * Math.cos(angle);
        const ny = cy + outerR * Math.sin(angle);
        const nodeR = 28;

        const isActive = type === active;
        const isDonatable = active && COMPAT[active]?.canDonateTo.includes(type);
        const isReceivable = active && COMPAT[active]?.canReceiveFrom.includes(type);

        // Glow
        if (isActive || isDonatable || isReceivable) {
          const glowR = nodeR * (isActive ? 2.5 : 1.8);
          const glowColor = isActive ? 'rgba(220,38,38,' : isDonatable ? 'rgba(34,197,94,' : 'rgba(59,130,246,';
          const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, glowR);
          g.addColorStop(0, `${glowColor}0.3)`);
          g.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(nx, ny, glowR, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        // Node circle
        ctx.beginPath();
        ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
        const nodeG = ctx.createRadialGradient(nx - nodeR * 0.3, ny - nodeR * 0.3, 2, nx, ny, nodeR);
        if (isActive) {
          nodeG.addColorStop(0, '#ff6b6b');
          nodeG.addColorStop(0.5, '#dc2626');
          nodeG.addColorStop(1, '#7f1d1d');
        } else if (isDonatable) {
          nodeG.addColorStop(0, '#4ade80');
          nodeG.addColorStop(0.5, '#16a34a');
          nodeG.addColorStop(1, '#14532d');
        } else if (isReceivable) {
          nodeG.addColorStop(0, '#60a5fa');
          nodeG.addColorStop(0.5, '#2563eb');
          nodeG.addColorStop(1, '#1e3a8a');
        } else {
          nodeG.addColorStop(0, '#4a0000');
          nodeG.addColorStop(0.5, '#2d0000');
          nodeG.addColorStop(1, '#1a0000');
        }
        ctx.fillStyle = nodeG;
        ctx.fill();

        // Border
        ctx.beginPath();
        ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? '#ff4444' : isDonatable ? '#22c55e' : isReceivable ? '#3b82f6' : 'rgba(220,38,38,0.3)';
        ctx.lineWidth = isActive ? 2 : 1.5;
        ctx.stroke();

        // Text
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${type.length > 2 ? 10 : 12}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(type, nx, ny);
      });
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  // Handle click on nodes via pointer events on overlay divs
  const getNodePos = (type, containerW, containerH) => {
    const outerR = Math.min(containerW, containerH) * 0.38;
    const angle = ANGLE_MAP[type];
    return {
      x: containerW / 2 + outerR * Math.cos(angle),
      y: containerH / 2 + outerR * Math.sin(angle),
    };
  };

  return (
    <div className="relative w-full" style={{ maxWidth: 480, margin: '0 auto' }}>
      <div className="relative" style={{ paddingTop: '100%' }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ borderRadius: '50%' }}
        />

        {/* Clickable overlay nodes */}
        {ALL_TYPES.map(type => {
          // Approximate positions for a 480px container
          const angle = ANGLE_MAP[type];
          const outerR = 38; // percent
          const left = 50 + outerR * Math.cos(angle);
          const top = 50 + outerR * Math.sin(angle);
          return (
            <button
              key={type}
              onClick={() => setSelected(s => s === type ? null : type)}
              onMouseEnter={() => setHovered(type)}
              onMouseLeave={() => setHovered(null)}
              className="absolute w-14 h-14 rounded-full focus:outline-none"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                transform: 'translate(-50%, -50%)',
                background: 'transparent',
                zIndex: 10,
              }}
              aria-label={`Select ${type}`}
            />
          );
        })}

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {active ? (
            <div className="text-center">
              <div className="text-3xl font-black text-slate-900 dark:text-white" style={{ textShadow: darkMode ? '0 0 20px rgba(220,38,38,0.8)' : '0 0 10px rgba(244,63,94,0.3)' }}>
                {active}
              </div>
              {BADGES[active] && (
                <div
                  className="text-xs font-bold px-2 py-0.5 rounded-full mt-1"
                  style={{
                    background: BADGES[active].color,
                    boxShadow: `0 0 12px ${BADGES[active].glow}`,
                    color: '#fff',
                  }}
                >
                  {BADGES[active].label}
                </div>
              )}
              <div className="text-[10px] text-rose-600 dark:text-red-400 mt-2 font-medium">
                Donates to {COMPAT[active]?.canDonateTo.length}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-red-650 text-2xl mb-1">🩸</div>
              <div className="text-slate-400 dark:text-white/60 text-xs font-medium">Select blood type</div>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3 text-xs text-slate-550 dark:text-slate-400">
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Selected</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> Can donate to</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Can receive from</div>
      </div>

      {/* Compatibility details */}
      {active && (
        <div className="mt-4 p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-green-600 dark:text-green-400 font-bold mb-1.5 text-xs uppercase tracking-wider">✅ Donates To</div>
              <div className="flex flex-wrap gap-1">
                {COMPAT[active]?.canDonateTo.map(t => (
                  <span key={t} className="px-2 py-0.5 bg-green-50 border border-green-200 dark:bg-green-900/40 dark:border-green-700/50 rounded-full text-green-700 dark:text-green-300 text-xs font-semibold">{t}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="text-blue-600 dark:text-blue-400 font-bold mb-1.5 text-xs uppercase tracking-wider">💉 Receives From</div>
              <div className="flex flex-wrap gap-1">
                {COMPAT[active]?.canReceiveFrom.map(t => (
                  <span key={t} className="px-2 py-0.5 bg-blue-50 border border-blue-200 dark:bg-blue-900/40 dark:border-blue-700/50 rounded-full text-blue-700 dark:text-blue-300 text-xs font-semibold">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodCompatibilityWheel;
