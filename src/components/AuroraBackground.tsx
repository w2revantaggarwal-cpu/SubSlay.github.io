import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/src/hooks';

interface OrbitNode {
  radiusFactor: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
}

const ORBIT_NODES: OrbitNode[] = [
  { radiusFactor: 0.22, angle: 0.6, speed: 0.00024, size: 3.2, color: 'rgba(217, 56, 30, 0.42)' },
  { radiusFactor: 0.34, angle: 2.3, speed: -0.00018, size: 3.0, color: 'rgba(30, 91, 255, 0.46)' },
  { radiusFactor: 0.46, angle: 4.1, speed: 0.00014, size: 3.2, color: 'rgba(16, 212, 142, 0.38)' },
  { radiusFactor: 0.58, angle: 1.2, speed: -0.00011, size: 2.8, color: 'rgba(227, 160, 24, 0.38)' },
  { radiusFactor: 0.7, angle: 5.0, speed: 0.00009, size: 2.6, color: 'rgba(244, 243, 238, 0.28)' },
];

export const AuroraBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = 0.5;
    let pointerY = 0.4;
    let currentX = 0.5;
    let currentY = 0.4;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: PointerEvent) => {
      pointerX = e.clientX / Math.max(1, width);
      pointerY = e.clientY / Math.max(1, height);
    };

    const draw = (now: number) => {
      const elapsed = now - start;
      currentX += (pointerX - currentX) * 0.04;
      currentY += (pointerY - currentY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const cx = width * (0.54 + (currentX - 0.5) * 0.035);
      const cy = height * (0.44 + (currentY - 0.5) * 0.035);
      const maxDim = Math.max(width, height);

      // Architectural crosshairs
      ctx.strokeStyle = 'rgba(244, 243, 238, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();

      // Concentric orbital rings + geometric Bauhaus pips
      for (let i = 0; i < ORBIT_NODES.length; i++) {
        const node = ORBIT_NODES[i];
        const r = maxDim * node.radiusFactor;

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          i % 2 === 0 ? 'rgba(244, 243, 238, 0.045)' : 'rgba(30, 91, 255, 0.075)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const angle = reducedMotion ? node.angle : node.angle + elapsed * node.speed;
        const nx = cx + Math.cos(angle) * r;
        const ny = cy + Math.sin(angle) * r;

        ctx.fillStyle = node.color;
        if (i % 2 === 0) {
          ctx.fillRect(nx - node.size, ny - node.size, node.size * 2, node.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(nx, ny, node.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    if (reducedMotion) {
      draw(start);
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    const onVisibility = () => {
      if (!document.hidden && !reducedMotion) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#000000]"
    >
      <div className="absolute inset-0 bg-arch-grid opacity-75" />
      <canvas ref={canvasRef} className="relative block w-full h-full opacity-85" />
    </div>
  );
};
