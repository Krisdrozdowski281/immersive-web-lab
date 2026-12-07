import React, { useEffect, useRef } from 'react';
import { OCEAN_ZONES, MAX_DEPTH_M } from '../data/oceanData';

export interface SonarWave {
  id: number;
  x: number;
  y: number;
  createdAt: number;
  color: string;
}

interface AbyssalCanvasProps {
  depthRef: React.MutableRefObject<number>;
  accentColorRef: React.MutableRefObject<string>;
  sonarWavesRef: React.MutableRefObject<SonarWave[]>;
}

interface Particle {
  x: number;
  y: number;
  z: number; // 0.25..1.0 parallax depth
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  hueType: number; // 0=cyan, 1=sapphire, 2=violet, 3=amber
  glow: number; // 0..1 bioluminescent excitation
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getWaterPalette(depthM: number): {
  top: [number, number, number];
  bottom: [number, number, number];
} {
  const clamped = Math.max(0, Math.min(MAX_DEPTH_M, depthM));
  for (let i = 0; i < OCEAN_ZONES.length; i++) {
    const z = OCEAN_ZONES[i];
    if (clamped <= z.maxDepth || i === OCEAN_ZONES.length - 1) {
      const span = Math.max(1, z.maxDepth - z.minDepth);
      const t = Math.max(0, Math.min(1, (clamped - z.minDepth) / span));
      const next = OCEAN_ZONES[Math.min(i + 1, OCEAN_ZONES.length - 1)];
      const top: [number, number, number] = [
        lerp(z.rgbTop[0], next.rgbTop[0], t * 0.85),
        lerp(z.rgbTop[1], next.rgbTop[1], t * 0.85),
        lerp(z.rgbTop[2], next.rgbTop[2], t * 0.85),
      ];
      const bottom: [number, number, number] = [
        lerp(z.rgbBottom[0], next.rgbBottom[0], t * 0.85),
        lerp(z.rgbBottom[1], next.rgbBottom[1], t * 0.85),
        lerp(z.rgbBottom[2], next.rgbBottom[2], t * 0.85),
      ];
      return { top, bottom };
    }
  }
  return { top: [2, 3, 7], bottom: [1, 2, 5] };
}

export const AbyssalCanvas: React.FC<AbyssalCanvasProps> = ({
  depthRef,
  accentColorRef,
  sonarWavesRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Mouse tracking with smooth spring damping
    const mouse = {
      tx: width * 0.5,
      ty: height * 0.42,
      x: width * 0.5,
      y: height * 0.42,
      vx: 0,
      vy: 0,
      active: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.active = true;
    };
    const onPointerLeave = () => {
      mouse.active = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    // Initialize 250 layered pelagic particles
    const PARTICLE_COUNT = 250;
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => {
      const z = 0.25 + Math.random() * 0.75;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        vx: (Math.random() - 0.5) * 0.24 * z,
        vy: (-0.08 - Math.random() * 0.22) * z,
        radius: (0.6 + Math.random() * 1.9) * z,
        baseAlpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        hueType: Math.random() < 0.55 ? 0 : Math.random() < 0.78 ? 1 : Math.random() < 0.92 ? 2 : 3,
        glow: 0,
      };
    });

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const depth = depthRef.current;

      // Smooth scroll velocity tracking for upward marine-snow descent sensation
      const curScrollY = window.scrollY;
      const deltaScroll = curScrollY - lastScrollY;
      lastScrollY = curScrollY;
      scrollVelocity = lerp(scrollVelocity, Math.max(-45, Math.min(45, deltaScroll)), 0.16);

      // Smooth pointer spring
      const prevMx = mouse.x;
      const prevMy = mouse.y;
      mouse.x = lerp(mouse.x, mouse.tx, 0.09);
      mouse.y = lerp(mouse.y, mouse.ty, 0.09);
      mouse.vx = mouse.x - prevMx;
      mouse.vy = mouse.y - prevMy;
      const pointerSpeed = Math.hypot(mouse.vx, mouse.vy);

      // 1. Pelagic Water Column Background Gradient
      const { top, bottom } = getWaterPalette(depth);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, `rgb(${top[0] | 0}, ${top[1] | 0}, ${top[2] | 0})`);
      bgGrad.addColorStop(1, `rgb(${bottom[0] | 0}, ${bottom[1] | 0}, ${bottom[2] | 0})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Surface Sunbeams & Volumetric Underwater Caustics (0m -> 380m)
      const sunFactor = Math.max(0, 1 - depth / 360);
      if (sunFactor > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Surface shimmer halo
        const surfGlow = ctx.createRadialGradient(
          width * 0.5 + (mouse.x - width * 0.5) * 0.08,
          -height * 0.08,
          20,
          width * 0.5,
          height * 0.18,
          width * 0.85
        );
        surfGlow.addColorStop(0, `rgba(125, 249, 255, ${0.26 * sunFactor})`);
        surfGlow.addColorStop(0.42, `rgba(34, 211, 238, ${0.1 * sunFactor})`);
        surfGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = surfGlow;
        ctx.fillRect(0, 0, width, height);

        // Volumetric sun shafts
        const rayCount = 7;
        for (let i = 0; i < rayCount; i++) {
          const norm = i / (rayCount - 1);
          const baseX = width * (0.08 + norm * 0.84) + Math.sin(elapsed * 0.35 + i * 1.3) * 42;
          const parallax = (mouse.x - width * 0.5) * (0.03 + (i % 3) * 0.015);
          const topX = baseX + parallax;
          const spread = 55 + Math.sin(elapsed * 0.45 + i * 2.1) * 24;
          const rayLen = height * (0.68 + (i % 2) * 0.22) * Math.pow(sunFactor, 0.55);
          const slant = (norm - 0.5) * 180 + Math.sin(elapsed * 0.25 + i) * 22;

          const rayGrad = ctx.createLinearGradient(topX, 0, topX + slant, rayLen);
          const rayAlpha = (0.045 + 0.035 * Math.sin(elapsed * 0.7 + i * 1.9)) * sunFactor;
          rayGrad.addColorStop(0, `rgba(153, 246, 228, ${rayAlpha * 1.5})`);
          rayGrad.addColorStop(0.45, `rgba(56, 189, 248, ${rayAlpha * 0.7})`);
          rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(topX - spread * 0.45, -10);
          ctx.lineTo(topX + spread * 0.45, -10);
          ctx.lineTo(topX + slant + spread * 1.6, rayLen);
          ctx.lineTo(topX + slant - spread * 1.6, rayLen);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Subtle ROV Optical Spotlight & Topographic Grid Reveal below 160m
      const deepFactor = Math.max(0, Math.min(1, (depth - 140) / 500));
      if (deepFactor > 0.02 && mouse.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const spotRadius = 260 + deepFactor * 90;
        const spot = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          6,
          mouse.x,
          mouse.y,
          spotRadius
        );
        spot.addColorStop(0, `rgba(94, 234, 212, ${0.11 * deepFactor})`);
        spot.addColorStop(0.38, `rgba(56, 189, 248, ${0.045 * deepFactor})`);
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(
          mouse.x - spotRadius,
          mouse.y - spotRadius,
          spotRadius * 2,
          spotRadius * 2
        );

        // Faint optical calibration reticle rings inside spotlight
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.065 * deepFactor})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 44, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 92, elapsed * 0.25, elapsed * 0.25 + Math.PI * 1.6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 4. Active Sonar Waves Update & Render
      const activeWaves = sonarWavesRef.current;
      for (let i = activeWaves.length - 1; i >= 0; i--) {
        const w = activeWaves[i];
        const age = (now - w.createdAt) * 0.001;
        if (age > 3.2) {
          activeWaves.splice(i, 1);
          continue;
        }
        const progress = age / 3.2;
        const maxR = Math.hypot(width, height) * 0.72;
        const radius = progress * maxR;
        const alpha = Math.pow(1 - progress, 1.7) * 0.72;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Main acoustic wavefront
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Soft glowing trailing shell
        const ringGrad = ctx.createRadialGradient(
          w.x,
          w.y,
          Math.max(0, radius - 42),
          w.x,
          w.y,
          radius + 4
        );
        ringGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        ringGrad.addColorStop(0.85, `rgba(34, 211, 238, ${alpha * 0.24})`);
        ringGrad.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.fillStyle = ringGrad;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius + 4, 0, Math.PI * 2);
        ctx.fill();

        // Secondary trailing echo ring
        if (age > 0.28) {
          const echoR = ((age - 0.28) / 3.2) * maxR;
          ctx.globalAlpha = alpha * 0.4;
          ctx.setLineDash([5, 9]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(w.x, w.y, echoR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      // 5. Marine Snow, Hydrothermal Embers & Bioluminescent Plankton
      const ventFactor =
        depth > 3300 && depth < 6400
          ? Math.sin(((depth - 3300) / 3100) * Math.PI)
          : 0;
      const biolumFactor = Math.max(0, Math.min(1, (depth - 160) / 600));
      const activeAccent = accentColorRef.current;

      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic fluid drift + scroll-driven vertical descent motion
        p.x += p.vx + Math.sin(elapsed * 0.45 + p.phase) * 0.16 * p.z;
        p.y += p.vy - scrollVelocity * 0.34 * p.z - ventFactor * 0.28 * p.z;

        // Cursor hydrodynamic disturbance & bioluminescent dinoflagellate flash
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        const interactR = 135;
        if (distSq < interactR * interactR && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / interactR) * 0.65;
          p.x += (dx / dist) * force * (1 + pointerSpeed * 0.12);
          p.y += (dy / dist) * force * (1 + pointerSpeed * 0.12);
          if (biolumFactor > 0.05) {
            p.glow = Math.min(1, p.glow + force * 0.24 * (0.5 + pointerSpeed * 0.12));
          }
        }

        // Sonar wave excitation! Particles flash brightly as the acoustic wave passes over them
        for (let wIdx = 0; wIdx < activeWaves.length; wIdx++) {
          const w = activeWaves[wIdx];
          const age = (now - w.createdAt) * 0.001;
          const waveR = (age / 3.2) * Math.hypot(width, height) * 0.72;
          const pd = Math.hypot(p.x - w.x, p.y - w.y);
          if (Math.abs(pd - waveR) < 28) {
            p.glow = Math.min(1, p.glow + 0.55);
          }
        }

        // Decay bioluminescent excitation smoothly
        p.glow *= 0.968;

        // Wrap around viewport seamlessly
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        } else if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        // Spontaneous twilight/midnight bioluminescence twinkle
        const twinkle =
          biolumFactor > 0.2 && p.hueType !== 3
            ? Math.max(0, Math.sin(elapsed * (0.9 + p.z) + p.phase * 3.1) - 0.86) * 5.2
            : 0;
        const totalGlow = Math.min(1, p.glow + twinkle * biolumFactor);

        // Determine particle color
        let r = 190;
        let g = 232;
        let b = 248;
        if (ventFactor > 0.35 && p.hueType === 3) {
          // Warm hydrothermal mineral ember
          r = 251;
          g = 146;
          b = 60;
        } else if (totalGlow > 0.08) {
          if (p.hueType === 0) {
            r = 56;
            g = 232;
            b = 255;
          } else if (p.hueType === 1) {
            r = 96;
            g = 165;
            b = 250;
          } else if (p.hueType === 2) {
            r = 192;
            g = 132;
            b = 252;
          } else {
            r = 251;
            g = 191;
            b = 36;
          }
        }

        const alpha = Math.min(
          0.95,
          p.baseAlpha * (0.45 + 0.55 * sunFactor + 0.28 * (1 - sunFactor)) +
            totalGlow * 0.72 +
            (ventFactor > 0.35 && p.hueType === 3 ? 0.32 * ventFactor : 0)
        );

        // Draw glow halo for excited bioluminescent plankton
        if (totalGlow > 0.14) {
          const haloR = p.radius * (3.6 + totalGlow * 4.5);
          const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
          halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${totalGlow * 0.55})`);
          halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + totalGlow * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Subtle Abyssal Hydrostatic Vignette (deepens gradually toward Challenger Deep)
      const vigStrength = 0.25 + (depth / MAX_DEPTH_M) * 0.42;
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.32,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, `rgba(1, 3, 8, ${vigStrength})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // Keep subtle reference to active accent so TypeScript/linting stays crisp
      void activeAccent;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [depthRef, accentColorRef, sonarWavesRef]);

  return (
    <canvas
      ref={canvasRef}
      className="abyssal-canvas"
      aria-hidden="true"
    />
  );
};
