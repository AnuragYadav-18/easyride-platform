import { useCallback } from 'react';

// Pure canvas-based confetti — no external library needed
export function useConfetti() {
  const fire = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#2563EB','#16A34A','#D97706','#DC2626','#7C3AED','#0891B2'];
    const pieces = Array.from({ length: 120 }, () => ({
      x:    Math.random() * canvas.width,
      y:    Math.random() * canvas.height - canvas.height,
      w:    Math.random() * 10 + 5,
      h:    Math.random() * 6 + 3,
      color:colors[Math.floor(Math.random() * colors.length)],
      vx:   (Math.random() - 0.5) * 4,
      vy:   Math.random() * 4 + 2,
      angle:Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
    }));

    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.angle += p.spin; p.vy += 0.1;
        if (p.y < canvas.height + 20) { alive = true; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
      });
      if (alive) { frame = requestAnimationFrame(draw); }
      else { canvas.remove(); }
    };
    frame = requestAnimationFrame(draw);
    setTimeout(() => { cancelAnimationFrame(frame); canvas.remove(); }, 4000);
  }, []);

  return fire;
}
