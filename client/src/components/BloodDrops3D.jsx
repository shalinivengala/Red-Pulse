import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const BloodDrops3D = () => {
  const canvasRef = useRef(null);
  const { darkMode } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H;
    let animId;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    const mouse = { x: -1000, y: -1000, vx: 0, vy: 0, lastX: 0, lastY: 0, active: false };

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      scrollVelocity = (currentScrollY - lastScrollY) * 0.85;
      lastScrollY = currentScrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.vx = mouse.x - mouse.lastX;
      mouse.vy = mouse.y - mouse.lastY;
      mouse.lastX = mouse.x;
      mouse.lastY = mouse.y;
      mouse.active = true;
    };
    const onMouseLeave = () => {
      mouse.active = false;
      mouse.x = -1000;
      mouse.y = -1000;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    class LiquidDrop {
      constructor(isInitial = false) {
        this.reset(isInitial);
      }

      reset(isInitial = false) {
        this.x = Math.random() * W;
        this.y = isInitial ? Math.random() * H : -25;
        this.r = 2 + Math.random() * 6; // Radius (2px to 8px)
        this.vx = (Math.random() - 0.5) * 0.4;
        
        // Base falling speed, larger drops fall faster
        this.baseSpeed = 0.8 + (this.r - 2) * 0.45;
        this.vy = this.baseSpeed;
        
        this.opacity = 0.75 + Math.random() * 0.25;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.015 + Math.random() * 0.025;
        
        // Sliding status
        this.stuck = Math.random() > 0.4;
        this.stuckTime = Math.random() * 150;
        this.trail = [];
        this.trailTimer = 0;
      }

      update() {
        // Apply scroll inertia (inertia pulls drops down when scrolling up, etc.)
        this.y += scrollVelocity * 0.08;
        
        // Calculate physics based on stuck or sliding status
        if (this.stuck) {
          this.vy *= 0.8; // decelerate
          this.stuckTime--;
          if (this.stuckTime <= 0 || this.r > 8) {
            this.stuck = false;
            this.stuckTime = 100 + Math.random() * 200;
          }
        } else {
          // Accelerate back to base speed
          this.vy += (this.baseSpeed - this.vy) * 0.1;
        }

        // Wobble physics
        this.wobble += this.wobbleSpeed;
        const wobbleX = Math.sin(this.wobble) * 0.25;
        
        this.x += this.vx + wobbleX;
        this.y += this.vy;

        // Air resistance / friction
        this.vx *= 0.98;

        // Interaction with mouse cursor
        if (mouse.active) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const repelRadius = 90;

          if (dist < repelRadius) {
            const force = (repelRadius - dist) / repelRadius;
            // Repel drop from mouse
            this.vx += (dx / dist) * force * 1.8;
            this.vy += (dy / dist) * force * 1.2;
            this.stuck = false; // unstuck if pushed
          }
        }

        // Leave wet trail behind
        if (this.r > 3) {
          this.trailTimer++;
          if (this.trailTimer % 5 === 0) {
            this.trail.push({ x: this.x, y: this.y, opacity: 0.65, r: this.r * 0.7 });
            if (this.trail.length > 25) this.trail.shift();
          }
        }

        // Update trail fade
        this.trail.forEach(pt => {
          pt.opacity -= 0.012;
        });
        this.trail = this.trail.filter(pt => pt.opacity > 0);

        // Reset if bottom exceeded
        if (this.y > H + 30) {
          this.reset(false);
        }
      }

      splat() {
        const count = 4 + Math.floor(Math.random() * 4);
        const splats = [];
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1 + Math.random() * 3;
          splats.push({
            x: this.x,
            y: this.y,
            r: this.r * 0.25,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1,
            life: 1.0,
          });
        }
        return splats;
      }

      draw() {
        // Draw the trail
        this.trail.forEach(pt => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${darkMode ? '160, 0, 10' : '220, 20, 30'}, ${pt.opacity * 0.28})`;
          ctx.fill();
        });

        const { x, y, r } = this;

        // 3D Liquid Drop Render
        ctx.save();
        ctx.globalAlpha = this.opacity;

        // 1. Drop shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = 2;

        // 2. Base liquid gradient
        ctx.beginPath();
        // Slightly elongate teardrop based on velocity
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        const stretch = Math.min(speed * 0.05, 0.35);
        ctx.ellipse(x, y, r, r * (1 + stretch), Math.atan2(this.vy, this.vx) - Math.PI / 2, 0, Math.PI * 2);
        
        // Shading source: light from top-left (off-center radial gradient)
        const gradient = ctx.createRadialGradient(
          x - r * 0.3,
          y - r * 0.3,
          r * 0.1,
          x,
          y,
          r
        );
        // Rich crimson hues
        gradient.addColorStop(0, '#ff4d6d'); // Bright crimson highlight core
        gradient.addColorStop(0.35, '#dc2626'); // Blood red base
        gradient.addColorStop(0.75, '#850612'); // Dark wine shadow edge
        gradient.addColorStop(1, '#3a0005'); // Outer dark border outline

        ctx.fillStyle = gradient;
        ctx.fill();

        // Remove shadow for internal lights
        ctx.shadowColor = 'transparent';

        // 3. Inner refraction ring (light bending at bottom-right corner)
        ctx.beginPath();
        ctx.arc(x, y, r * 0.85, 0.1 * Math.PI, 0.65 * Math.PI);
        ctx.strokeStyle = 'rgba(255, 160, 160, 0.38)';
        ctx.lineWidth = r * 0.16;
        ctx.lineCap = 'round';
        ctx.stroke();

        // 4. Specular gloss highlight (bright reflective spot on top-left surface)
        ctx.beginPath();
        ctx.ellipse(
          x - r * 0.35,
          y - r * 0.35,
          r * 0.22,
          r * 0.11,
          -Math.PI / 4,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.fill();

        ctx.restore();
      }
    }

    // Initialize drops
    const maxDrops = 38;
    const drops = Array.from({ length: maxDrops }, () => new LiquidDrop(true));
    let splatParticles = [];

    const tick = () => {
      animId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, W, H);

      // Dampen scroll velocity
      scrollVelocity *= 0.92;

      // Update and draw drops
      drops.forEach((drop) => {
        drop.update();
        drop.draw();

        // Splat condition: big drop runs into the bottom or triggers splat
        if (drop.y > H - 10 && Math.random() > 0.85 && drop.r > 6) {
          splatParticles.push(...drop.splat());
          drop.reset(false);
        }
      });

      // Handle custom merge checks
      for (let i = 0; i < drops.length; i++) {
        for (let j = i + 1; j < drops.length; j++) {
          const d1 = drops[i];
          const d2 = drops[j];
          const dx = d1.x - d2.x;
          const dy = d1.y - d2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const limit = d1.r + d2.r;

          if (dist < limit * 0.88) {
            // Merge d2 into d1 (if d1 is larger)
            const source = d1.r >= d2.r ? d1 : d2;
            const target = d1.r >= d2.r ? d2 : d1;

            const newR = Math.min(Math.sqrt(source.r * source.r + target.r * target.r), 14);
            source.r = newR;
            // Weighted position
            source.x = (source.x * source.r + target.x * target.r) / (source.r + target.r);
            source.y = (source.y * source.r + target.y * target.r) / (source.r + target.r);
            source.vy += target.vy * 0.2;
            source.vx += target.vx * 0.2;
            source.stuck = false;

            // Reset target (it has been absorbed)
            target.reset(false);
          }
        }
      }

      // Update and draw splat particles
      splatParticles.forEach((sp, idx) => {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.15; // gravity
        sp.life -= 0.024;
        
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${darkMode ? '160, 0, 10' : '220, 20, 30'}, ${sp.life})`;
        ctx.fill();
      });
      splatParticles = splatParticles.filter((sp) => sp.life > 0);
    };

    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [darkMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 2 }} // Render above backgrounds, below interactive content
    />
  );
};

export default BloodDrops3D;
