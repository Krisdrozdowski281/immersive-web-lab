import React, { useEffect, useRef } from 'react';
import { SonarWave } from '../AbyssalCanvas';
import {
  MAX_VOLCANO_ELEV_M,
  MIN_VOLCANO_ELEV_M,
  getVolcanoStratum,
} from '../../data/vulcanisData';

interface VulcanisCanvasProps {
  volcanoElevRef: React.MutableRefObject<number>;
  pulseWavesRef: React.MutableRefObject<SonarWave[]>;
}

interface EmberNode {
  x: number;
  y: number;
  size: number;
  speedY: number;
  wobble: number;
  phase: number;
  hot: boolean;
}

export const VulcanisCanvas: React.FC<VulcanisCanvasProps> = ({
  volcanoElevRef,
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

    const embers: EmberNode[] = Array.from({ length: 120 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.8 + Math.random() * 2.2,
      speedY: 0.022 + Math.random() * 0.055,
      wobble: 0.008 + Math.random() * 0.018,
      phase: i * 0.83,
      hot: i % 3 !== 0,
    }));

    const render = (now: number) => {
      const t = now * 0.001;
      const elev = volcanoElevRef.current;
      const norm = Math.max(
        0,
        Math.min(1, (MAX_VOLCANO_ELEV_M - elev) / (MAX_VOLCANO_ELEV_M - MIN_VOLCANO_ELEV_M))
      );
      const stratum = getVolcanoStratum(elev);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      const [r1, g1, b1] = stratum.rgbTop;
      const [r2, g2, b2] = stratum.rgbBottom;
      bgGrad.addColorStop(0, `rgb(${r1}, ${g1}, ${b1})`);
      bgGrad.addColorStop(1, `rgb(${r2}, ${g2}, ${b2})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const px = (pointerRef.current.x - 0.5) * 40;

      // Convective magma underglow rising from the lower viewport — intensifies with crustal depth
      const magmaGlow = ctx.createRadialGradient(
        width * 0.5 - px * 0.35,
        height * 1.04,
        30,
        width * 0.5 - px * 0.35,
        height * 0.96,
        Math.max(width, height) * (0.55 + norm * 0.3)
      );
      magmaGlow.addColorStop(0, `rgba(251, 146, 60, ${0.14 + norm * 0.24})`);
      magmaGlow.addColorStop(0.42, `rgba(234, 88, 12, ${0.07 + norm * 0.14})`);
      magmaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = magmaGlow;
      ctx.fillRect(0, 0, width, height);

      // Slow glowing basalt magma fissure veins in deeper conduit/chamber strata
      const veinAlpha = Math.max(0, (norm - 0.35) / 0.65) * 0.24;
      if (veinAlpha > 0.02) {
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) {
          const bx = width * (0.14 + k * 0.18) - px * 0.4;
          const pulse = 0.65 + 0.35 * Math.sin(t * 1.5 + k * 1.3);
          ctx.strokeStyle = `rgba(249, 115, 22, ${veinAlpha * pulse})`;
          ctx.beginPath();
          ctx.moveTo(bx, height);
          ctx.bezierCurveTo(
            bx + Math.sin(t * 0.5 + k) * 42,
            height * 0.66,
            bx - Math.cos(t * 0.4 + k) * 38,
            height * 0.32,
            bx + 18,
            0
          );
          ctx.stroke();
        }
      }

      // Rising incandescent embers & tephra sparks
      for (const e of embers) {
        const ey = (((e.y - t * e.speedY * (0.8 + norm * 0.6)) % 1) + 1) % 1;
        const ex = e.x + Math.sin(t * 1.1 + e.phase) * e.wobble;
        const cx = ((ex * width - px * 0.3) % width + width) % width;
        const cy = ey * height;
        const flicker = 0.35 + 0.65 * Math.sin(t * 4.2 + e.phase);

        ctx.fillStyle = e.hot
          ? `rgba(251, 191, 36, ${flicker * (0.45 + norm * 0.4)})`
          : `rgba(249, 115, 22, ${flicker * 0.45})`;
        ctx.beginPath();
        ctx.arc(cx, cy, e.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding Seismic P-Wave / S-Wave Shock Rings
      const waves = pulseWavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        const age = (now - w.createdAt) / 1000;
        if (age > 2.1) {
          waves.splice(i, 1);
          continue;
        }
        const progress = age / 2.1;
        const rP = 18 + progress * Math.max(width, height) * 0.52;
        const rS = 10 + progress * Math.max(width, height) * 0.31;
        const alpha = (1 - progress) * 0.62;

        // Fast primary P-wave ring
        ctx.strokeStyle = '#fbbf24';
        ctx.globalAlpha = alpha * 0.75;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y, rP, 0, Math.PI * 2);
        ctx.stroke();

        // Slower, stronger shear S-wave ring
        ctx.strokeStyle = '#f97316';
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.4 * (1 - progress * 0.4);
        ctx.beginPath();
        ctx.arc(w.x, w.y, rS, 0, Math.PI * 2);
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
  }, [volcanoElevRef, pulseWavesRef]);

  return <canvas ref={canvasRef} className="abyssal-canvas" aria-hidden="true" />;
};
