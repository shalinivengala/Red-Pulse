import { useEffect, useRef } from 'react';

const BloodDrops = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Blood drop particles
    class BloodDrop {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height * 0.5;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = Math.random() * 1 + 0.5;
        this.size = Math.random() * 8 + 4;
        this.opacity = Math.random() * 0.6 + 0.3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = Math.random() * 0.02 + 0.01;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // gravity
        this.vx *= 0.99; // air resistance
        this.rotation += this.rotationSpeed;
        this.wobble += this.wobbleSpeed;
        this.opacity -= 0.002;

        // Bounce off edges
        if (this.x < 0 || this.x > canvas.width) this.vx *= -0.8;
        if (this.y > canvas.height) {
          this.reset();
        }
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = Math.random() * 1 + 0.5;
        this.opacity = Math.random() * 0.6 + 0.3;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Draw blood drop shape
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
        gradient.addColorStop(0, '#ff4444');
        gradient.addColorStop(0.7, '#cc0000');
        gradient.addColorStop(1, '#990000');

        ctx.fillStyle = gradient;
        
        // Draw drop shape (teardrop)
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Add shine/reflection
        ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
        ctx.beginPath();
        ctx.ellipse(-this.size * 0.3, -this.size * 0.4, this.size * 0.3, this.size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // Glow effect for drops
    class GlowEffect {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.life = 1;
        this.maxLife = 0.8;
      }

      update() {
        this.life -= 0.02;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.life * 0.3;
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 30);
        gradient.addColorStop(0, '#ff6666');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const drops = Array.from({ length: 25 }, () => new BloodDrop());
    const glows = [];

    const animate = () => {
      // Clear with semi-transparent background for trail effect
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw drops
      drops.forEach((drop, index) => {
        drop.update();
        drop.draw();

        // Add glow effect occasionally
        if (Math.random() > 0.95) {
          glows.push(new GlowEffect(drop.x, drop.y));
        }
      });

      // Update and draw glows
      for (let i = glows.length - 1; i >= 0; i--) {
        glows[i].update();
        glows[i].draw();
        if (glows[i].life <= 0) {
          glows.splice(i, 1);
        }
      }

      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 pointer-events-none"
      style={{ 
        zIndex: 10,
        width: '100vw',
        height: '100vh',
        display: 'block',
        margin: 0,
        padding: 0
      }}
    />
  );
};

export default BloodDrops;
