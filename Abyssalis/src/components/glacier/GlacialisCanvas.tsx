import React, { useEffect, useRef } from 'react';
import { SonarWave } from '../AbyssalCanvas';
import { MAX_ICE_DEPTH_M, getGlacierStratum } from '../../data/glacialisData';

interface GlacialisCanvasProps {
  iceDepthRef: React.MutableRefObject<number>;
  pulseWavesRef: React.MutableRefObject<SonarWave[]>;
}

interface IceParticle {
  x: number;
  y: number;
  size: number;
  driftX: number;
  speedY: number;
  phase: number;
}

export const GlacialisCanvas: React.FC<GlacialisCanvasProps> = ({
  iceDepthRef,
  pulseWavesRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: MouseEvent) => {
      pointerRef.current.x = e.clientX / Math.max(1, window.innerWidth);
      pointerRef.current.y = e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const flakes: IceParticle[] = Array.from({ length: 130 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.9 + Math.random() * 2.1,
      driftX: (Math.random() - 0.35) * 0.025,
      speedY: 0.015 + Math.random() * 0.032,
      phase: i * 0.91,
    }));

    const render = (now: number) => {
      const t = now * 0.001;
      const depth = iceDepthRef.current;
      const norm = Math.max(0, Math.min(1, depth / MAX_ICE_DEPTH_M));
      const stratum = getGlacierStratum(depth);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      const [r1, g1, b1] = stratum.rgbTop;
      const [r2, g2, b2] = stratum.rgbBottom;
      bgGrad.addColorStop(0, `rgb(${r1}, ${g1}, ${b1})`);
      bgGrad.addColorStop(1, `rgb(${r2}, ${g2}, ${b2})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const px = (pointerRef.current.x - 0.5) * 38;

      // Aurora Australis silk curtains near the surface (strictly mint-emerald & glacial cyan)
      const auroraAlpha = Math.max(0, 1 - norm * 2.8);
      if (auroraAlpha > 0.01) {
        for (let ribbon = 0; ribbon < 3; ribbon++) {
          ctx.beginPath();
          const baseY = height * (0.14 + ribbon * 0.08);
          for (let x = 0; x <= width; x += 28) {
            const wave =
              Math.sin(x * 0.004 + t * (0.45 + ribbon * 0.14) + ribbon * 1.5) * 34 +
              Math.cos(x * 0.009 - t * 0.32) * 16;
            const y = baseY + wave;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineTo(width, baseY - 120);
          ctx.lineTo(0, baseY - 120);
          ctx.closePath();

          const aurGrad = ctx.createLinearGradient(0, baseY - 110, 0, baseY + 55);
          aurGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
          aurGrad.addColorStop(
            0.55,
            ribbon === 1
              ? `rgba(125, 211, 252, ${0.12 * auroraAlpha})`
              : `rgba(94, 234, 212, ${0.14 * auroraAlpha})`
          );
          aurGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = aurGrad;
          ctx.fill();
        }
      }

      // Blue-ice refractive light fractures in mid-depth crevasse & Pleistocene ice
      const fractureAlpha = Math.sin(norm * Math.PI) * 0.22;
      if (fractureAlpha > 0.02) {
        ctx.strokeStyle = `rgba(125, 211, 252, ${fractureAlpha})`;
        ctx.lineWidth = 1;
        for (let k = 0; k < 7; k++) {
          const x0 = ((k * 0.17 + 0.08) * width) - px * 0.5;
          ctx.beginPath();
          ctx.moveTo(x0, 0);
          ctx.lineTo(x0 + Math.sin(t * 0.2 + k) * 35, height * 0.45);
          ctx.lineTo(x0 - 28 + Math.cos(t * 0.2 + k) * 20, height);
          ctx.stroke();
        }
      }

      // Subglacial Lake Vostok liquid luminescence near bottom
      const lakeAlpha = Math.max(0, (norm - 0.72) / 0.28);
      if (lakeAlpha > 0.02) {
        const lakeGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.85,
          20,
          width * 0.5,
          height * 0.85,
          width * 0.65
        );
        lakeGrad.addColorStop(0, `rgba(103, 232, 249, ${0.16 * lakeAlpha})`);
        lakeGrad.addColorStop(0.55, `rgba(56, 189, 248, ${0.07 * lakeAlpha})`);
        lakeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lakeGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Diamond-dust crystals at surface -> suspended ancient air bubbles deeper inside ice
      for (const f of flakes) {
        const fx = (((f.x + t * f.driftX * (1 - norm * 0.8)) % 1) + 1) % 1;
        const fy = (((f.y + t * f.speedY * (1 - norm * 0.75)) % 1) + 1) % 1;
        const cx = fx * width - px * 0.35;
        const cy = fy * height;
        const shimmer = 0.28 + 0.45 * Math.sin(t * 2.4 + f.phase);

        if (norm < 0.35) {
          // Crystalline snow speck
          ctx.fillStyle = `rgba(224, 242, 254, ${shimmer})`;
          ctx.beginPath();
          ctx.arc(cx, cy, f.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Trapped pressurized ancient air bubble inside deep glacial ice
          ctx.strokeStyle = `rgba(125, 211, 252, ${shimmer * 0.8})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(cx, cy, f.size * 1.15, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Expanding Cryo-Seismic Ice Echo Rings
      const waves = pulseWavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        const age = (now - w.createdAt) / 1000;
        if (age > 2.2) {
          waves.splice(i, 1);
          continue;
        }
        const progress = age / 2.2;
        const radius = 14 + progress * Math.max(width, height) * 0.44;
        const alpha = (1 - progress) * 0.58;

        ctx.strokeStyle = w.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.6;
        // Hexagonal crystalline wave ring
        ctx.beginPath();
        for (let side = 0; side <= 6; side++) {
          const ang = (side / 6) * Math.PI * 2 + progress * 0.25;
          const vx = w.x + Math.cos(ang) * radius;
          const vy = w.y + Math.sin(ang) * radius;
          if (side === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius * 0.78, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onPointerMove);
    };
  }, [iceDepthRef, pulseWavesRef]);

  return <canvas ref={canvasRef} className="abyssal-canvas" aria-hidden="true" />;
};
