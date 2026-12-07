import React, { useEffect, useRef } from 'react';
import { SonarWave } from '../AbyssalCanvas';
import { getSpaceStratum } from '../../data/astralisData';

interface AstralisCanvasProps {
  cosmicRef: React.MutableRefObject<number>;
  pulseWavesRef: React.MutableRefObject<SonarWave[]>;
}

interface StarNode {
  x: number;
  y: number;
  z: number; // parallax depth 0.2..1.0
  size: number;
  phase: number;
  tint: string;
}

export const AstralisCanvas: React.FC<AstralisCanvasProps> = ({
  cosmicRef,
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

    const tints = ['#f8fafc', '#fef3c7', '#bae6fd', '#fde68a', '#e2e8f0'];
    const stars: StarNode[] = Array.from({ length: 220 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.2 + Math.random() * 0.85,
      size: 0.5 + Math.random() * 1.65,
      phase: i * 0.73,
      tint: tints[i % tints.length],
    }));

    const render = (now: number) => {
      const t = now * 0.001;
      const cosmic = cosmicRef.current;
      const norm = Math.max(0, Math.min(1, cosmic / 1000));
      const stratum = getSpaceStratum(cosmic);

      // Smooth obsidian deep-space backdrop gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      const [r1, g1, b1] = stratum.rgbTop;
      const [r2, g2, b2] = stratum.rgbBottom;
      bgGrad.addColorStop(0, `rgb(${r1}, ${g1}, ${b1})`);
      bgGrad.addColorStop(1, `rgb(${r2}, ${g2}, ${b2})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const px = (pointerRef.current.x - 0.5) * 44;
      const py = (pointerRef.current.y - 0.5) * 32;

      // Subtle golden-cyan cosmic dust glow (strictly no purple on dark!)
      const dustX = width * (0.68 - norm * 0.22) - px * 0.4;
      const dustY = height * (0.28 + norm * 0.16) - py * 0.4;
      const dustGrad = ctx.createRadialGradient(
        dustX,
        dustY,
        20,
        dustX,
        dustY,
        Math.max(width, height) * 0.56
      );
      dustGrad.addColorStop(0, `rgba(245, 185, 66, ${0.07 + norm * 0.05})`);
      dustGrad.addColorStop(0.45, `rgba(94, 196, 212, ${0.055 + (1 - norm) * 0.04})`);
      dustGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dustGrad;
      ctx.fillRect(0, 0, width, height);

      // Planetary airglow horizon arc near Kármán Line (fades cleanly as we leave LEO)
      const limbAlpha = Math.max(0, 1 - norm * 3.4);
      if (limbAlpha > 0.01) {
        const arcR = Math.max(width, height) * 1.15;
        const arcCx = width * 0.5 - px * 0.3;
        const arcCy = height + arcR - height * 0.19 - py * 0.2;

        const limbGlow = ctx.createRadialGradient(arcCx, arcCy, arcR - 36, arcCx, arcCy, arcR + 70);
        limbGlow.addColorStop(0, `rgba(12, 42, 68, ${0.65 * limbAlpha})`);
        limbGlow.addColorStop(0.55, `rgba(94, 196, 212, ${0.28 * limbAlpha})`);
        limbGlow.addColorStop(0.75, `rgba(245, 185, 66, ${0.14 * limbAlpha})`);
        limbGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = limbGlow;
        ctx.beginPath();
        ctx.arc(arcCx, arcCy, arcR + 70, Math.PI, Math.PI * 2);
        ctx.fill();
      }

      // Gravitational lensing Einstein arcs emerge at deep-field range
      const lensAlpha = Math.max(0, (norm - 0.55) / 0.45);
      if (lensAlpha > 0.02) {
        const lx = width * 0.52 - px * 0.45;
        const ly = height * 0.48 - py * 0.45;
        const ringR = Math.min(width, height) * 0.24;

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(t * 0.06);
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          const startA = k * 2.1 + Math.sin(t * 0.25 + k) * 0.12;
          ctx.arc(0, 0, ringR + k * 16, startA, startA + 1.15);
          ctx.strokeStyle =
            k === 1
              ? `rgba(245, 185, 66, ${0.18 * lensAlpha})`
              : `rgba(125, 211, 252, ${0.13 * lensAlpha})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Multi-layer parallax starfield
      for (const s of stars) {
        const sx = (((s.x * width - px * s.z - t * 3.5 * s.z) % width) + width) % width;
        const sy = (((s.y * height - py * s.z - norm * 160 * s.z) % height) + height) % height;
        const twinkle = 0.45 + 0.55 * Math.sin(t * (1.2 + s.z * 1.8) + s.phase);
        ctx.globalAlpha = twinkle * (0.45 + s.z * 0.55);
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.75 + s.z * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle orbital trajectory sweep arcs
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(
        width * 0.5 - px * 0.2,
        height * 0.5 - py * 0.2,
        width * 0.42,
        height * 0.22,
        -0.22 + norm * 0.35,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      // Expanding Radio-Telescope Pulse Rings
      const waves = pulseWavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        const age = (now - w.createdAt) / 1000;
        if (age > 2.4) {
          waves.splice(i, 1);
          continue;
        }
        const progress = age / 2.4;
        const radius = 16 + progress * Math.max(width, height) * 0.48;
        const alpha = (1 - progress) * 0.55;

        ctx.strokeStyle = w.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.8 * (1 - progress * 0.5);
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.4;
        ctx.setLineDash([5, 9]);
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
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
  }, [cosmicRef, pulseWavesRef]);

  return <canvas ref={canvasRef} className="abyssal-canvas" aria-hidden="true" />;
};
