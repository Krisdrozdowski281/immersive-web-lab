import React, { useEffect, useRef } from 'react';
import { AnimatedSpecimenId } from '../worlds/types';

interface SpecimenCanvasArtProps {
  visualId: AnimatedSpecimenId;
  accentColor: string;
}

/**
 * 60fps Dark-Field Animated Biological Specimen Renderer
 * Renders living, smoothly animated organisms inside SpecimenInspector
 * for specimens tagged with `animatedVisual` — trivially extensible for future fauna!
 */
export const SpecimenCanvasArt: React.FC<SpecimenCanvasArtProps> = ({
  visualId,
  accentColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 640;
    let height = 480;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width || 640);
      height = Math.max(240, rect.height || 480);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Pre-seeded ambient micro-particles
    const specks = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73.1) % 100) / 100,
      y: ((i * 39.7) % 100) / 100,
      r: 0.7 + (i % 4) * 0.55,
      speed: 0.008 + (i % 5) * 0.004,
      phase: i * 1.13,
    }));

    const drawSeaAngel = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.5 + Math.sin(t * 1.4) * 10;
      const flap = Math.sin(t * 2.7);
      const scale = Math.min(width, height) / 420;

      // Subtle translucent body aura
      const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 185 * scale);
      aura.addColorStop(0, 'rgba(94, 234, 212, 0.16)');
      aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Gossamer Parapodia Wings (left + right symmetric figure-8 stroke)
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(-0.18 + flap * 0.42);

        const wingGrad = ctx.createLinearGradient(10, -20, 145, 30);
        wingGrad.addColorStop(0, 'rgba(186, 246, 255, 0.42)');
        wingGrad.addColorStop(0.55, 'rgba(94, 234, 212, 0.22)');
        wingGrad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');

        ctx.beginPath();
        ctx.moveTo(18, -22);
        ctx.bezierCurveTo(68, -62 - flap * 18, 138, -32 - flap * 24, 146, 14);
        ctx.bezierCurveTo(132, 54 + flap * 10, 66, 48, 16, 18);
        ctx.closePath();
        ctx.fillStyle = wingGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 246, 255, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Delicate radial wing striations
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.2)';
        ctx.lineWidth = 0.8;
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.moveTo(20, -10 + k * 6);
          ctx.quadraticCurveTo(80, -24 + k * 14 - flap * 8, 130, -6 + k * 10);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Outer translucent glass torso & tapering tail
      const bodyGrad = ctx.createLinearGradient(0, -135, 0, 155);
      bodyGrad.addColorStop(0, 'rgba(207, 250, 254, 0.34)');
      bodyGrad.addColorStop(0.45, 'rgba(125, 211, 252, 0.2)');
      bodyGrad.addColorStop(1, 'rgba(94, 234, 212, 0.08)');

      ctx.beginPath();
      ctx.moveTo(0, -118);
      ctx.bezierCurveTo(42, -108, 44, -45, 36, 18);
      ctx.bezierCurveTo(28, 86, 10, 128, Math.sin(t * 2.2) * 8, 158);
      ctx.bezierCurveTo(-10, 128, -28, 86, -36, 18);
      ctx.bezierCurveTo(-44, -45, -42, -108, 0, -118);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 246, 255, 0.58)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Head sensory horn-like tentacles + glowing buccal crown
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 16, -108);
        ctx.quadraticCurveTo(side * 34, -138, side * 24, -152 + Math.sin(t * 3 + side) * 4);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Luminous warm amber visceral/lipid core inside translucent torso
      const coreGlow = ctx.createRadialGradient(0, -18, 4, 0, -10, 52);
      coreGlow.addColorStop(0, 'rgba(254, 215, 102, 0.92)');
      coreGlow.addColorStop(0.42, 'rgba(249, 115, 22, 0.65)');
      coreGlow.addColorStop(0.85, 'rgba(234, 88, 12, 0.14)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.ellipse(0, -12, 26, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Internal nerve filament spine
      ctx.beginPath();
      ctx.moveTo(0, -82);
      ctx.quadraticCurveTo(Math.sin(t * 2.2) * 4, 40, Math.sin(t * 2.2) * 6, 140);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.38)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.restore();
    };

    const drawVolcanoSnail = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.54;
      const scale = Math.min(width, height) / 420;

      // Volcanic ember underglow
      const glow = ctx.createRadialGradient(cx, cy + 55 * scale, 12, cx, cy + 20 * scale, 210 * scale);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.25)');
      glow.addColorStop(0.55, 'rgba(245, 158, 11, 0.08)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Rising hydrothermal shimmer wisps behind shell
      for (let i = 0; i < 6; i++) {
        const wx = -90 + i * 36 + Math.sin(t * 1.4 + i) * 8;
        const grad = ctx.createLinearGradient(wx, 95, wx, -135);
        grad.addColorStop(0, 'rgba(249, 115, 22, 0.14)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(wx, 95);
        ctx.bezierCurveTo(wx + Math.sin(t + i) * 18, 20, wx - Math.cos(t + i) * 16, -60, wx, -135);
        ctx.stroke();
      }

      // Armored overlapping iron-sulfide foot scales (pyrite & greigite metallic sheen)
      const shimmer = 0.5 + 0.5 * Math.sin(t * 2.1);
      for (let row = 0; row < 4; row++) {
        const count = 9 - row;
        for (let col = 0; col < count; col++) {
          const sx = -112 + row * 12 + col * 28;
          const sy = 44 + row * 15 + Math.sin(t * 1.8 + col * 0.5) * 1.6;
          const scaleGrad = ctx.createLinearGradient(sx - 12, sy - 10, sx + 14, sy + 14);
          scaleGrad.addColorStop(0, `rgba(251, 191, 36, ${0.42 + shimmer * 0.22})`);
          scaleGrad.addColorStop(0.45, 'rgba(68, 56, 48, 0.94)');
          scaleGrad.addColorStop(1, 'rgba(24, 18, 16, 0.98)');

          ctx.beginPath();
          ctx.ellipse(sx, sy, 16, 10, -0.18 + col * 0.04, 0, Math.PI * 2);
          ctx.fillStyle = scaleGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // Coiled Iron-Sulfide Composite Shell
      const shellGrad = ctx.createRadialGradient(-28, -54, 12, -10, -24, 125);
      shellGrad.addColorStop(0, 'rgba(253, 224, 130, 0.62)');
      shellGrad.addColorStop(0.28, 'rgba(180, 105, 42, 0.85)');
      shellGrad.addColorStop(0.65, 'rgba(54, 38, 30, 0.96)');
      shellGrad.addColorStop(1, 'rgba(20, 14, 12, 0.98)');

      ctx.beginPath();
      ctx.ellipse(-10, -24, 106, 86, -0.15, 0, Math.PI * 2);
      ctx.fillStyle = shellGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Logarithmic spiral growth ridges on shell
      ctx.strokeStyle = 'rgba(254, 215, 102, 0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.4; a += 0.12) {
        const r = 6 + a * 6.8;
        const px = -26 + Math.cos(a) * r * 1.08;
        const py = -32 + Math.sin(a) * r * 0.88;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Cephalic sensory tentacles gently swaying forward
      for (const dy of [-8, 10]) {
        ctx.beginPath();
        ctx.moveTo(84, 34 + dy);
        ctx.quadraticCurveTo(132, 22 + dy + Math.sin(t * 2.5 + dy) * 8, 156, 12 + dy + Math.cos(t * 2.1) * 10);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.78)';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawPyrolobusMat = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) / 420;

      const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 210 * scale);
      bg.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
      bg.addColorStop(0.55, 'rgba(251, 113, 133, 0.1)');
      bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Interconnected hydrogen-respiring hyperthermophile filaments
      const nodes = Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + Math.sin(t * 0.5 + i) * 0.08;
        const dist = i === 0 ? 0 : 52 + (i % 3) * 44;
        return {
          x: Math.cos(angle) * dist + Math.sin(t * 1.1 + i * 1.7) * 6,
          y: Math.sin(angle) * dist * 0.8 + Math.cos(t * 0.9 + i * 1.3) * 6,
          r: i === 0 ? 34 : 15 + (i % 4) * 6,
          phase: i * 0.9,
        };
      });

      // Filament bridges
      ctx.lineWidth = 1.4;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(251, 191, 36, ${0.32 * (1 - d / 130)})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.quadraticCurveTo(
              (nodes[i].x + nodes[j].x) * 0.5 + Math.sin(t * 2 + i) * 10,
              (nodes[i].y + nodes[j].y) * 0.5 + Math.cos(t * 2 + j) * 10,
              nodes[j].x,
              nodes[j].y
            );
            ctx.stroke();
          }
        }
      }

      // Lobed archaeal cells with glowing tetraether monolayer membranes
      for (const n of nodes) {
        const pulse = 1 + Math.sin(t * 2.4 + n.phase) * 0.07;
        const r = n.r * pulse;
        const cellGrad = ctx.createRadialGradient(n.x - r * 0.25, n.y - r * 0.25, r * 0.1, n.x, n.y, r * 1.25);
        cellGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
        cellGrad.addColorStop(0.45, 'rgba(249, 115, 22, 0.72)');
        cellGrad.addColorStop(0.82, 'rgba(225, 29, 72, 0.45)');
        cellGrad.addColorStop(1, 'rgba(30, 8, 8, 0.1)');

        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
          const lobe = 1 + 0.14 * Math.sin(a * 4 + t * 1.8 + n.phase);
          const px = n.x + Math.cos(a) * r * lobe;
          const py = n.y + Math.sin(a) * r * lobe;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = cellGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 215, 102, 0.65)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const t = now * 0.001;
      ctx.fillStyle = '#020408';
      ctx.fillRect(0, 0, width, height);

      // Ambient dark-field floating particulates
      for (const sp of specks) {
        const py = ((sp.y - t * sp.speed) % 1 + 1) % 1;
        const px = sp.x + Math.sin(t * 0.8 + sp.phase) * 0.012;
        const alpha = 0.15 + 0.25 * Math.sin(t * 2 + sp.phase);
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.beginPath();
        ctx.arc(px * width, py * height, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (visualId === 'sea-angel') {
        drawSeaAngel(t);
      } else if (visualId === 'volcano-snail') {
        drawVolcanoSnail(t);
      } else {
        drawPyrolobusMat(t);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visualId, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      className="specimen-photo specimen-live-canvas"
      aria-label={`Live animated dark-field visualization of ${visualId}`}
    />
  );
};
