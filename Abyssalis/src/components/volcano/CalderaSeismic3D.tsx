import React, { useEffect, useRef, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { vulcanisAudio } from '../../audio/WorldAudioEngines';

export const CalderaSeismic3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tremorCount, setTremorCount] = useState(0);
  const rotRef = useRef({ yaw: 0.45, pitch: 0.5, dragging: false, lastX: 0, lastY: 0 });
  const shockRef = useRef(0);

  const triggerTremor = () => {
    shockRef.current = 1.0;
    setTremorCount((c) => c + 1);
    vulcanisAudio.triggerPulse();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 760;
    let height = 380;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width || 760);
      height = Math.max(260, rect.height || 380);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const project = (x: number, y: number, z: number, yaw: number, pitch: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const scale = 340 / (3.15 + z2);
      return {
        sx: width * 0.5 + x1 * scale,
        sy: height * 0.56 - y2 * scale,
      };
    };

    const getConeY = (nx: number, nz: number) => {
      const r = Math.hypot((nx - 0.5) * 2.2, (nz - 0.5) * 2.2);
      // Volcanic stratocone with sunken summit caldera
      const cone = Math.exp(-r * r * 1.85) * 0.92;
      const calderaDip = Math.exp(-r * r * 18) * 0.28;
      const flankRibs = Math.sin(Math.atan2(nz - 0.5, nx - 0.5) * 7) * 0.03 * Math.min(1, r);
      return cone - calderaDip + flankRibs - 0.1;
    };

    const rows = 24;
    const cols = 24;

    const render = (now: number) => {
      const t = now * 0.001;
      if (!rotRef.current.dragging) {
        rotRef.current.yaw += 0.0024;
      }
      shockRef.current = Math.max(0, shockRef.current - 0.012);

      ctx.fillStyle = '#090403';
      ctx.fillRect(0, 0, width, height);

      const { yaw, pitch } = rotRef.current;

      // Subterranean Magma Chamber & Feeder Conduit glow
      const chamberCenter = project(0, -0.62, 0, yaw, pitch);
      const chamberPulse = 1 + Math.sin(t * 2.6) * 0.08 + shockRef.current * 0.35;
      const chamberGrad = ctx.createRadialGradient(
        chamberCenter.sx,
        chamberCenter.sy,
        6,
        chamberCenter.sx,
        chamberCenter.sy,
        92 * chamberPulse
      );
      chamberGrad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      chamberGrad.addColorStop(0.35, 'rgba(249, 115, 22, 0.45)');
      chamberGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = chamberGrad;
      ctx.beginPath();
      ctx.arc(chamberCenter.sx, chamberCenter.sy, 92 * chamberPulse, 0, Math.PI * 2);
      ctx.fill();

      // Central glowing feeder conduit pipe rising from chamber (-0.62) to caldera (+0.52)
      const conduitTop = project(0, 0.54, 0, yaw, pitch);
      const pipeGrad = ctx.createLinearGradient(
        chamberCenter.sx,
        chamberCenter.sy,
        conduitTop.sx,
        conduitTop.sy
      );
      pipeGrad.addColorStop(0, 'rgba(254, 215, 102, 0.85)');
      pipeGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.65)');
      pipeGrad.addColorStop(1, 'rgba(251, 113, 133, 0.35)');
      ctx.strokeStyle = pipeGrad;
      ctx.lineWidth = 4 + shockRef.current * 4;
      ctx.beginPath();
      ctx.moveTo(chamberCenter.sx, chamberCenter.sy);
      ctx.lineTo(conduitTop.sx, conduitTop.sy);
      ctx.stroke();

      // Stratovolcano wireframe mesh
      for (let r = 0; r < rows; r++) {
        const nz = r / (rows - 1);
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const dist = Math.hypot((nx - 0.5) * 2.2, (nz - 0.5) * 2.2);
          const tremorRipple =
            shockRef.current > 0.02
              ? Math.sin(dist * 14 - (1 - shockRef.current) * 12) * 0.045 * shockRef.current
              : 0;
          const y = getConeY(nx, nz) + tremorRipple;
          const p = project((nx - 0.5) * 2.2, y, (nz - 0.5) * 2.2, yaw, pitch);
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle =
          shockRef.current > 0.1
            ? `rgba(251, 191, 36, ${0.3 + shockRef.current * 0.5})`
            : 'rgba(249, 115, 22, 0.34)';
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }

      // Expanding 3D seismic wave ring from magma chamber
      if (shockRef.current > 0.02) {
        const waveR = (1 - shockRef.current) * 1.45;
        ctx.beginPath();
        for (let a = 0; a <= 36; a++) {
          const ang = (a / 36) * Math.PI * 2;
          const p = project(Math.cos(ang) * waveR, -0.3 + (1 - shockRef.current) * 0.4, Math.sin(ang) * waveR, yaw, pitch);
          if (a === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = `rgba(254, 240, 138, ${shockRef.current * 0.85})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.fillText('3D SEISMIC TOMOGRAPHY · CALDERA CONE & MAGMA CONDUIT', 14, 22);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.78)';
      ctx.fillText('DRAG TO ORBIT · CHAMBER DEPTH: -12 KM · HARMONIC TREMOR MONITOR', 14, height - 14);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section className="lab-card" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header">
        <div>
          <div className="lab-eyebrow is-volcano-kicker">
            <Activity size={13} />
            <span>3D VOLCANIC SEISMOLOGY · CRUSTAL PLUMBING</span>
          </div>
          <h3 className="lab-title">Caldera Conduit &amp; Magma Chamber Tomography</h3>
          <p className="lab-subtitle">
            Orbit the stratovolcano wireframe and trigger a deep harmonic tremor to watch P-waves
            and S-waves ripple upward from the 12 km silicate reservoir.
          </p>
        </div>

        <div className="sonar-toolbar">
          <button type="button" className="hud-btn" onClick={triggerTremor}>
            <Activity size={13} />
            <span>Trigger Tremor {tremorCount > 0 ? `(#${tremorCount})` : ''}</span>
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              rotRef.current.yaw = 0.45;
              rotRef.current.pitch = 0.5;
            }}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="sonar-canvas-shell is-volcano-shell">
        <canvas
          ref={canvasRef}
          className="sonar-3d-canvas"
          style={{ height: '380px' }}
          onPointerDown={(e) => {
            rotRef.current.dragging = true;
            rotRef.current.lastX = e.clientX;
            rotRef.current.lastY = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!rotRef.current.dragging) return;
            const dx = e.clientX - rotRef.current.lastX;
            const dy = e.clientY - rotRef.current.lastY;
            rotRef.current.yaw += dx * 0.008;
            rotRef.current.pitch = Math.max(0.18, Math.min(1.2, rotRef.current.pitch + dy * 0.006));
            rotRef.current.lastX = e.clientX;
            rotRef.current.lastY = e.clientY;
          }}
          onPointerUp={() => {
            rotRef.current.dragging = false;
          }}
          onPointerLeave={() => {
            rotRef.current.dragging = false;
          }}
        />
      </div>
    </section>
  );
};
