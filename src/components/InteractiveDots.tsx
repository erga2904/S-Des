import { useEffect, useRef } from 'react';

export function InteractiveDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{
      x: number;
      y: number;
      baseX: number;
      baseY: number;
      vx: number;
      vy: number;
      radius: number;
    }> = [];

    const mouse = {
      x: -1000,
      y: -1000,
      radius: 90,
    };

    // Initialize evenly spaced particles
    const gap = 30;
    const cols = Math.floor(width / gap);
    const rows = Math.floor(height / gap);

    for (let c = 0; c <= cols; c++) {
      for (let r = 0; r <= rows; r++) {
        const x = c * gap + (width % gap) / 2;
        const y = r * gap + (height % gap) / 2;
        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          radius: 1.5,
        });
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      
      // Re-populate on resize
      particles.length = 0;
      const newCols = Math.floor(width / gap);
      const newRows = Math.floor(height / gap);
      for (let c = 0; c <= newCols; c++) {
        for (let r = 0; r <= newRows; r++) {
          const x = c * gap + (width % gap) / 2;
          const y = r * gap + (height % gap) / 2;
          particles.push({
            x,
            y,
            baseX: x,
            baseY: y,
            vx: 0,
            vy: 0,
            radius: 1.5,
          });
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Check dark mode state dynamically from HTML class list
      const isDark = document.documentElement.classList.contains('dark') || 
                     window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(71, 85, 105, 0.12)';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Calculating distance to mouse
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          // Push away from cursor (subtle force)
          const pushX = Math.cos(angle) * force * 3.2;
          const pushY = Math.sin(angle) * force * 3.2;

          p.vx -= pushX;
          p.vy -= pushY;
        }

        // Return to original position force
        const homeDx = p.baseX - p.x;
        const homeDy = p.baseY - p.y;
        
        p.vx += homeDx * 0.08;
        p.vy += homeDy * 0.08;

        // Friction
        p.vx *= 0.85;
        p.vy *= 0.85;

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Drawing
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-20 pointer-events-none"
    />
  );
}
