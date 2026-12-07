import React, { useEffect, useRef } from 'react';
import { FOREST_STRATA, MAX_ALTITUDE_M } from '../../data/rainforestData';
import { SonarWave } from '../AbyssalCanvas';

interface RainforestCanvasProps {
  altitudeRef: React.MutableRefObject<number>;
  pulseWavesRef: React.MutableRefObject<SonarWave[]>;
}

interface ForestParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  kind: 'pollen' | 'leaf' | 'firefly' | 'spore';
  angle: number;
  spin: number;
  glow: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getForestPalette(altM: number): {
  top: [number, number, number];
  bottom: [number, number, number];
} {
  const clamped = Math.max(-2, Math.min(MAX_ALTITUDE_M, altM));
  for (let i = 0; i < FOREST_STRATA.length; i++) {
    const s = FOREST_STRATA[i];
    if (clamped >= s.bottomAltitudeM || i === FOREST_STRATA.length - 1) {
      const span = Math.max(0.5, s.topAltitudeM - s.bottomAltitudeM);
      const t = Math.max(0, Math.min(1, (s.topAltitudeM - clamped) / span));
      const next = FOREST_STRATA[Math.min(i + 1, FOREST_STRATA.length - 1)];
      return {
        top: [
          lerp(s.rgbTop[0], next.rgbTop[0], t * 0.85),
          lerp(s.rgbTop[1], next.rgbTop[1], t * 0.85),
          lerp(s.rgbTop[2], next.rgbTop[2], t * 0.85),
        ],
        bottom: [
          lerp(s.rgbBottom[0], next.rgbBottom[0], t * 0.85),
          lerp(s.rgbBottom[1], next.rgbBottom[1], t * 0.85),
          lerp(s.rgbBottom[2], next.rgbBottom[2], t * 0.85),
        ],
      };
    }
  }
  return { top: [3, 9, 7], bottom: [2, 6, 5] };
}

export const RainforestCanvas: React.FC<RainforestCanvasProps> = ({
  altitudeRef,
  pulseWavesRef,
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

    const COUNT = 230;
    const particles: ForestParticle[] = Array.from({ length: COUNT }, (_, idx) => {
      const z = 0.28 + Math.random() * 0.72;
      const roll = idx / COUNT;
      const kind: ForestParticle['kind'] =
        roll < 0.42 ? 'pollen' : roll < 0.56 ? 'leaf' : roll < 0.8 ? 'firefly' : 'spore';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        vx: (Math.random() - 0.35) * 0.32 * z,
        vy: (kind === 'leaf' ? 0.25 + Math.random() * 0.35 : (Math.random() - 0.5) * 0.18) * z,
        radius: (kind === 'leaf' ? 3.2 + Math.random() * 3.5 : 0.8 + Math.random() * 1.9) * z,
        baseAlpha: 0.16 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        kind,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        glow: 0,
      };
    });

    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const alt = altitudeRef.current;

      const curScrollY = window.scrollY;
      const deltaScroll = curScrollY - lastScrollY;
      lastScrollY = curScrollY;
      scrollVel = lerp(scrollVel, Math.max(-45, Math.min(45, deltaScroll)), 0.16);

      const prevMx = mouse.x;
      const prevMy = mouse.y;
      mouse.x = lerp(mouse.x, mouse.tx, 0.09);
      mouse.y = lerp(mouse.y, mouse.ty, 0.09);
      mouse.vx = mouse.x - prevMx;
      mouse.vy = mouse.y - prevMy;
      const pointerSpeed = Math.hypot(mouse.vx, mouse.vy);

      // 1. Dynamic Equatorial Rainforest Vertical Gradient
      const { top, bottom } = getForestPalette(alt);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, `rgb(${top[0] | 0}, ${top[1] | 0}, ${top[2] | 0})`);
      bgGrad.addColorStop(1, `rgb(${bottom[0] | 0}, ${bottom[1] | 0}, ${bottom[2] | 0})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Equatorial Sunfleck God-Rays piercing through Canopy Foliage (70m -> 8m)
      const sunFactor = Math.max(0, Math.min(1, (alt - 4) / 66));
      if (sunFactor > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const crownGlow = ctx.createRadialGradient(
          width * 0.5 + (mouse.x - width * 0.5) * 0.06,
          -height * 0.06,
          16,
          width * 0.5,
          height * 0.2,
          width * 0.85
        );
        crownGlow.addColorStop(0, `rgba(253, 224, 130, ${0.24 * sunFactor})`);
        crownGlow.addColorStop(0.45, `rgba(52, 211, 153, ${0.09 * sunFactor})`);
        crownGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = crownGlow;
        ctx.fillRect(0, 0, width, height);

        const rayCount = 8;
        for (let i = 0; i < rayCount; i++) {
          const norm = i / (rayCount - 1);
          const baseX = width * (0.06 + norm * 0.88) + Math.sin(elapsed * 0.28 + i * 1.6) * 38;
          const parallax = (mouse.x - width * 0.5) * (0.025 + (i % 3) * 0.012);
          const topX = baseX + parallax;
          const spread = 38 + Math.sin(elapsed * 0.5 + i * 1.8) * 18;
          const rayLen = height * (0.7 + (i % 2) * 0.24) * Math.pow(sunFactor, 0.45);
          const slant = (norm - 0.5) * 210 + Math.sin(elapsed * 0.22 + i) * 18;

          const rayGrad = ctx.createLinearGradient(topX, 0, topX + slant, rayLen);
          const alpha = (0.04 + 0.032 * Math.sin(elapsed * 0.65 + i * 2.3)) * sunFactor;
          rayGrad.addColorStop(0, `rgba(254, 240, 178, ${alpha * 1.45})`);
          rayGrad.addColorStop(0.5, `rgba(74, 222, 128, ${alpha * 0.6})`);
          rayGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(topX - spread * 0.4, -10);
          ctx.lineTo(topX + spread * 0.4, -10);
          ctx.lineTo(topX + slant + spread * 1.5, rayLen);
          ctx.lineTo(topX + slant - spread * 1.5, rayLen);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Soft Lantern / Canopy Mist Beam following cursor in shade understory & floor (< 32m)
      const shadeFactor = Math.max(0, Math.min(1, (32 - alt) / 28));
      if (shadeFactor > 0.04 && mouse.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const spotR = 240 + shadeFactor * 90;
        const spot = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, spotR);
        spot.addColorStop(0, `rgba(110, 231, 183, ${0.11 * shadeFactor})`);
        spot.addColorStop(0.45, `rgba(251, 191, 36, ${0.035 * shadeFactor})`);
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(mouse.x - spotR, mouse.y - spotR, spotR * 2, spotR * 2);
        ctx.restore();
      }

      // 4. Bioacoustic Mist / Canopy Echo Rings
      const activeWaves = pulseWavesRef.current;
      for (let i = activeWaves.length - 1; i >= 0; i--) {
        const w = activeWaves[i];
        const age = (now - w.createdAt) * 0.001;
        if (age > 3.0) {
          activeWaves.splice(i, 1);
          continue;
        }
        const progress = age / 3.0;
        const maxR = Math.hypot(width, height) * 0.62;
        const radius = progress * maxR;
        const alpha = Math.pow(1 - progress, 1.75) * 0.65;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        if (age > 0.24) {
          const echoR = ((age - 0.24) / 3.0) * maxR;
          ctx.globalAlpha = alpha * 0.42;
          ctx.setLineDash([4, 8]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(w.x, w.y, echoR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      // 5. Living Rainforest Particles: Golden Pollen, Drifting Leaves, Fireflies & Biolum Spores
      const floorFactor = Math.max(0, Math.min(1, (16 - alt) / 18));
      const canopyWind = 0.2 + sunFactor * 0.7;

      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx * canopyWind + Math.sin(elapsed * 0.6 + p.phase) * 0.28 * p.z;
        p.y += p.vy - scrollVel * 0.34 * p.z;
        p.angle += p.spin;

        // Cursor breeze swirl + firefly/spore awakening
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        const interactR = 135;
        if (distSq < interactR * interactR && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / interactR) * 0.62;
          p.x += (dx / dist) * force * (1 + pointerSpeed * 0.12);
          p.y += (dy / dist) * force * (1 + pointerSpeed * 0.12);
          p.glow = Math.min(1, p.glow + force * 0.26);
        }

        // Bioacoustic wave excitation
        for (let wIdx = 0; wIdx < activeWaves.length; wIdx++) {
          const w = activeWaves[wIdx];
          const age = (now - w.createdAt) * 0.001;
          const waveR = (age / 3.0) * Math.hypot(width, height) * 0.62;
          if (Math.abs(Math.hypot(p.x - w.x, p.y - w.y) - waveR) < 26) {
            p.glow = Math.min(1, p.glow + 0.6);
          }
        }

        p.glow *= 0.966;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        } else if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        if (p.kind === 'leaf') {
          // Delicate tumbling botanical leaf silhouette
          const leafAlpha = p.baseAlpha * (0.35 + sunFactor * 0.55);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = `rgba(52, 211, 153, ${leafAlpha * 0.7})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 1.4, p.radius * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        // Firefly / bioluminescent spore pulse stronger near understory & floor
        const pulse =
          p.kind === 'firefly' || p.kind === 'spore'
            ? Math.max(0, Math.sin(elapsed * (1.2 + p.z) + p.phase * 3.5) - 0.68) * 3.2
            : 0;
        const activeGlow = Math.min(
          1,
          p.glow + pulse * (0.28 + floorFactor * 0.72)
        );

        let r = 253;
        let g = 230;
        let b = 138; // golden pollen
        if (p.kind === 'spore') {
          r = 45;
          g = 212;
          b = 191; // emerald-mint mycelial spore
        } else if (p.kind === 'firefly') {
          r = 163;
          g = 230;
          b = 53; // electric lime-gold firefly
        }

        const alpha = Math.min(
          0.95,
          p.baseAlpha * (p.kind === 'pollen' ? 0.35 + sunFactor * 0.65 : 0.25 + floorFactor * 0.65) +
            activeGlow * 0.75
        );

        if (activeGlow > 0.15) {
          const haloR = p.radius * (3.8 + activeGlow * 5.2);
          const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
          halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${activeGlow * 0.55})`);
          halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + activeGlow * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Soft Canopy Shade Vignette (deepens gracefully toward the forest floor)
      const vigStrength = 0.22 + floorFactor * 0.44;
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.32,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, `rgba(2, 7, 4, ${vigStrength})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [altitudeRef, pulseWavesRef]);

  return <canvas ref={canvasRef} className="abyssal-canvas" aria-hidden="true" />;
};
