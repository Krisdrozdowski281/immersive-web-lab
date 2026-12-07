import React, { useEffect, useRef, useState } from 'react';
import { Radar, RotateCw, Compass } from 'lucide-react';
import { hydrophone } from '../audio/HydrophoneEngine';

type SonarPalette = 'cyan' | 'thermal' | 'wireframe';

interface TrenchLandmark {
  label: string;
  depth: string;
  gx: number; // grid index 0..1
  gz: number; // grid index 0..1
}

const LANDMARKS: TrenchLandmark[] = [
  { label: 'CHALLENGER DEEP', depth: '-10,935 m', gx: 0.5, gz: 0.52 },
  { label: 'SIRENA DEEP', depth: '-10,714 m', gx: 0.72, gz: 0.48 },
  { label: 'MARIANA ARC RIDGE', depth: '-4,180 m', gx: 0.24, gz: 0.16 },
];

// Deterministic procedural Mariana subduction trench bathymetry (height in [-1..1])
function sampleTrenchElevation(u: number, v: number): number {
  // Trench axis curves gently across u (0..1) near v = 0.52
  const trenchCenterV = 0.52 + Math.sin(u * Math.PI * 1.6) * 0.08;
  const distFromAxis = Math.abs(v - trenchCenterV);

  // Steep asymmetric subduction V-trough (Pacific plate subducting beneath Mariana plate)
  const trough = -Math.exp(-Math.pow(distFromAxis / 0.19, 1.75)) * 1.15;

  // Flanking outer-rise ridge & seamounts
  const ridge =
    Math.exp(-Math.pow((v - 0.15) / 0.14, 2)) * 0.42 +
    Math.exp(-Math.pow((v - 0.88) / 0.15, 2)) * 0.3;

  // Multi-octave geological roughness
  const n1 = Math.sin(u * 13.4 + v * 7.2) * Math.cos(u * 6.8 - v * 11.1) * 0.095;
  const n2 = Math.sin(u * 29.1 - v * 21.7) * 0.038;
  const basinPinch =
    -Math.exp(-(Math.pow(u - 0.5, 2) + Math.pow(v - 0.52, 2)) / 0.025) * 0.22;

  return trough + ridge + n1 + n2 + basinPinch;
}

export const BathymetrySonar3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [palette, setPalette] = useState<SonarPalette>('cyan');
  const [autoRotate, setAutoRotate] = useState(true);

  const stateRef = useRef({
    yaw: -0.58,
    pitch: 0.62,
    targetYaw: -0.58,
    targetPitch: 0.62,
    dragging: false,
    lastX: 0,
    lastY: 0,
    sweepProgress: 0.2,
    palette: 'cyan' as SonarPalette,
    autoRotate: true,
  });

  useEffect(() => {
    stateRef.current.palette = palette;
  }, [palette]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  const triggerSweep = () => {
    stateRef.current.sweepProgress = 0;
    hydrophone.triggerSonarPing();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLS = 44;
    const ROWS = 34;

    // Precompute bathymetric elevation grid
    const grid: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      const row: number[] = [];
      const v = r / (ROWS - 1);
      for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1);
        row.push(sampleTrenchElevation(u, v));
      }
      grid.push(row);
    }

    let width = 800;
    let height = 460;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(280, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;

    const project = (
      x: number,
      y: number,
      z: number,
      yaw: number,
      pitch: number
    ) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const fov = Math.min(width, height) * 0.92;
      const camDist = 3.15;
      const scale = fov / (camDist + z2);

      return {
        sx: width * 0.5 + x1 * scale,
        sy: height * 0.52 - y2 * scale,
        depth: z2,
        scale,
      };
    };

    const getStrokeColor = (
      elev: number,
      sweepBoost: number,
      mode: SonarPalette
    ) => {
      // elev roughly in [-1.35 .. +0.5]
      const norm = Math.max(0, Math.min(1, (elev + 1.35) / 1.85));
      if (mode === 'thermal') {
        const r = Math.round(60 + (1 - norm) * 195 + sweepBoost * 60);
        const g = Math.round(45 + norm * 165 + sweepBoost * 90);
        const b = Math.round(140 * norm + 30 + sweepBoost * 100);
        return `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${0.28 + sweepBoost * 0.72})`;
      }
      if (mode === 'wireframe') {
        const l = Math.round(140 + norm * 90 + sweepBoost * 60);
        return `rgba(${Math.min(255, l)}, ${Math.min(255, l + 15)}, 255, ${0.22 + sweepBoost * 0.75})`;
      }
      // Multibeam Cyan: deep trench glows rich electric indigo-cyan, ridges crisp teal-white
      const r = Math.round(18 + norm * 90 + sweepBoost * 120);
      const g = Math.round(120 + norm * 125 + sweepBoost * 80);
      const b = Math.round(215 + norm * 40);
      return `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${0.24 + (1 - norm) * 0.25 + sweepBoost * 0.65})`;
    };

    const render = () => {
      const s = stateRef.current;

      if (s.autoRotate && !s.dragging) {
        s.targetYaw += 0.0024;
      }
      s.yaw += (s.targetYaw - s.yaw) * 0.08;
      s.pitch += (s.targetPitch - s.pitch) * 0.08;

      // Advance multibeam sonar sweep pulse continuously across the trench
      s.sweepProgress += 0.0065;
      if (s.sweepProgress > 1.45) {
        s.sweepProgress = 0;
      }

      // Clear background with subtle radar vignette
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        20,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      bg.addColorStop(0, 'rgba(8, 28, 48, 0.42)');
      bg.addColorStop(1, 'rgba(2, 5, 12, 0.86)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Project all vertices
      const projected: { sx: number; sy: number; elev: number; u: number; v: number }[][] = [];
      for (let r = 0; r < ROWS; r++) {
        const pRow = [];
        const v = r / (ROWS - 1);
        for (let c = 0; c < COLS; c++) {
          const u = c / (COLS - 1);
          const elev = grid[r][c];
          const wx = (u - 0.5) * 2.55;
          const wz = (v - 0.5) * 1.95;
          const wy = elev * 0.52;
          const p = project(wx, wy, wz, s.yaw, s.pitch);
          pRow.push({ sx: p.sx, sy: p.sy, elev, u, v });
        }
        projected.push(pRow);
      }

      // Draw longitudinal ridge lines (along trench axis)
      ctx.lineWidth = 1;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 1; c++) {
          const a = projected[r][c];
          const b = projected[r][c + 1];
          const midU = (a.u + b.u) * 0.5;
          const distSweep = Math.abs(midU - s.sweepProgress);
          const sweepBoost = distSweep < 0.09 ? Math.pow(1 - distSweep / 0.09, 2) : 0;

          ctx.strokeStyle = getStrokeColor((a.elev + b.elev) * 0.5, sweepBoost, s.palette);
          ctx.lineWidth = 0.85 + sweepBoost * 1.5;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      // Draw cross-trench sonar profile ribs (every 2nd column for visual clarity)
      for (let c = 0; c < COLS; c += 2) {
        const u = c / (COLS - 1);
        const distSweep = Math.abs(u - s.sweepProgress);
        const sweepBoost = distSweep < 0.09 ? Math.pow(1 - distSweep / 0.09, 2) : 0;

        for (let r = 0; r < ROWS - 1; r++) {
          const a = projected[r][c];
          const b = projected[r + 1][c];
          ctx.strokeStyle = getStrokeColor((a.elev + b.elev) * 0.5, sweepBoost * 0.85, s.palette);
          ctx.lineWidth = 0.65 + sweepBoost * 1.25;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      // Draw 3D Pinned Bathymetric Landmarks
      LANDMARKS.forEach((lm) => {
        const elev = sampleTrenchElevation(lm.gx, lm.gz);
        const wx = (lm.gx - 0.5) * 2.55;
        const wz = (lm.gz - 0.5) * 1.95;
        const wy = elev * 0.52;
        const base = project(wx, wy, wz, s.yaw, s.pitch);
        const top = project(wx, wy + 0.34, wz, s.yaw, s.pitch);

        const isDeepest = lm.label === 'CHALLENGER DEEP';
        const pinColor = isDeepest ? '#67e8f9' : 'rgba(226, 232, 240, 0.78)';

        // Vertical telemetry pin
        ctx.strokeStyle = pinColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(base.sx, base.sy);
        ctx.lineTo(top.sx, top.sy);
        ctx.stroke();

        // Glowing seabed anchor dot
        ctx.fillStyle = pinColor;
        ctx.beginPath();
        ctx.arc(base.sx, base.sy, isDeepest ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (isDeepest) {
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
          ctx.beginPath();
          ctx.arc(base.sx, base.sy, 8 + Math.sin(performance.now() * 0.005) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crisp label tag
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = pinColor;
        ctx.fillText(lm.label, top.sx + 8, top.sy + 3);
        ctx.font = '400 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
        ctx.fillText(lm.depth, top.sx + 8, top.sy + 15);
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.targetYaw += dx * 0.0075;
    stateRef.current.targetPitch = Math.max(
      0.22,
      Math.min(1.22, stateRef.current.targetPitch + dy * 0.0065)
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stateRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  return (
    <div className="lab-panel sonar-3d-panel" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header sonar-header">
        <div>
          <span className="lab-kicker">
            <Compass size={12} />
            MULTIBEAM SONAR BATHYMETRY · 11°22&apos;N 142°35&apos;E
          </span>
          <h3 className="lab-title">The Mariana Subduction Trench in 3D</h3>
          <p className="lab-subtitle">
            Drag to orbit the tectonic rift where the ancient Pacific Plate plunges beneath the
            Mariana Plate, carving a 2,550-kilometer crescent abyss down to 10,935 meters.
          </p>
        </div>

        <div className="sonar-toolbar">
          <div className="segmented-control">
            {(['cyan', 'thermal', 'wireframe'] as SonarPalette[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`seg-btn ${palette === mode ? 'is-active' : ''}`}
                onClick={() => setPalette(mode)}
              >
                {mode === 'cyan' ? 'Multibeam' : mode === 'thermal' ? 'Thermal' : 'Contour'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`hud-btn ${autoRotate ? 'is-active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={13} />
            <span>Orbit</span>
          </button>

          <button type="button" className="hud-btn is-highlight" onClick={triggerSweep}>
            <Radar size={13} />
            <span>Ping Sweep</span>
          </button>
        </div>
      </div>

      <div className="sonar-canvas-shell">
        <canvas
          ref={canvasRef}
          className="sonar-3d-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <div className="sonar-overlay-badge">
          DRAG TO ORBIT · LIVE MULTIBEAM ECHO SWEEP
        </div>
        <div className="sonar-scale-bar">
          <span>-4,000 m</span>
          <div className={`sonar-scale-grad mode-${palette}`} />
          <span>-10,935 m</span>
        </div>
      </div>
    </div>
  );
};
