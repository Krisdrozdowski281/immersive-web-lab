import React, { useEffect, useRef, useState } from 'react';
import { Radar, RotateCcw } from 'lucide-react';
import { glacialisAudio } from '../../audio/WorldAudioEngines';

export const SubglacialRadar3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const rotRef = useRef({ yaw: 0.65, pitch: 0.58, dragging: false, lastX: 0, lastY: 0 });
  const scanPhaseRef = useRef(0);

  const triggerRadarSweep = () => {
    scanPhaseRef.current = 0;
    setPulseCount((c) => c + 1);
    glacialisAudio.triggerPulse();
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

    const cols = 28;
    const rows = 24;

    // Heightfield for subglacial Lake Vostok bedrock basin
    const getBedrockY = (nx: number, nz: number) => {
      const dist = Math.hypot((nx - 0.5) * 1.4, (nz - 0.5) * 2.1);
      const basin = dist < 0.58 ? -0.45 * Math.cos((dist / 0.58) * Math.PI * 0.5) : 0;
      const ridges = Math.sin(nx * 9.5) * Math.cos(nz * 7.2) * 0.14;
      return basin + ridges;
    };

    const project = (x: number, y: number, z: number, yaw: number, pitch: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const scale = 340 / (3.1 + z2);
      return {
        sx: width * 0.5 + x1 * scale,
        sy: height * 0.54 - y2 * scale,
      };
    };

    const render = (now: number) => {
      const t = now * 0.001;
      if (!rotRef.current.dragging) {
        rotRef.current.yaw += 0.0022;
      }
      scanPhaseRef.current = (scanPhaseRef.current + 0.009) % 1;

      ctx.fillStyle = '#02070e';
      ctx.fillRect(0, 0, width, height);

      const { yaw, pitch } = rotRef.current;

      // Upper translucent Antarctic ice sheet canopy plane (y = +0.52)
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.12)';
      ctx.lineWidth = 0.85;
      for (let r = 0; r <= 6; r++) {
        const nz = r / 6;
        ctx.beginPath();
        for (let c = 0; c <= 6; c++) {
          const nx = c / 6;
          const p = project((nx - 0.5) * 2.2, 0.52 + Math.sin(nx * 5) * 0.02, (nz - 0.5) * 2.2, yaw, pitch);
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Bedrock + Subglacial Lake Vostok reflective basin wireframe
      for (let r = 0; r < rows; r++) {
        const nz = r / (rows - 1);
        const scanHighlight = Math.exp(-Math.pow((nz - scanPhaseRef.current) * 8, 2));
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const y = getBedrockY(nx, nz) - 0.12;
          const p = project((nx - 0.5) * 2.2, y, (nz - 0.5) * 2.2, yaw, pitch);
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle =
          scanHighlight > 0.3
            ? `rgba(125, 211, 252, ${0.42 + scanHighlight * 0.55})`
            : 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = scanHighlight > 0.3 ? 1.6 : 1;
        ctx.stroke();
      }

      // Liquid mirror surface of Lake Vostok at y = -0.34
      ctx.beginPath();
      for (let a = 0; a <= 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const lx = Math.cos(ang) * 0.72;
        const lz = Math.sin(ang) * 0.48;
        const ripple = Math.sin(t * 2 + ang * 3) * 0.008;
        const p = project(lx, -0.34 + ripple, lz, yaw, pitch);
        if (a === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.fillStyle = 'rgba(94, 234, 212, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // HUD annotation
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.8)';
      ctx.fillText('AIRBORNE 60 MHz ICE-PENETRATING RADAR · LAKE VOSTOK BASIN', 14, 22);
      ctx.fillStyle = 'rgba(94, 234, 212, 0.72)';
      ctx.fillText('DRAG TO ORBIT · ICE THICKNESS: 3,769 M · LIQUID DEPTH: 800 M', 14, height - 14);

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
          <div className="lab-eyebrow is-glacier-kicker">
            <Radar size={13} />
            <span>3D SUBGLACIAL TOMOGRAPHY · LAKE VOSTOK</span>
          </div>
          <h3 className="lab-title">4-Kilometer Ice-Penetrating Radar Basin</h3>
          <p className="lab-subtitle">
            Drag to rotate the 3D radar cross-section piercing East Antarctica’s solid ice canopy
            down to the flat liquid mirror of Lake Vostok.
          </p>
        </div>

        <div className="sonar-toolbar">
          <button type="button" className="hud-btn" onClick={triggerRadarSweep}>
            <Radar size={13} />
            <span>Radar Sweep {pulseCount > 0 ? `(#${pulseCount})` : ''}</span>
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              rotRef.current.yaw = 0.65;
              rotRef.current.pitch = 0.58;
            }}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="sonar-canvas-shell is-glacier-shell">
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
            rotRef.current.pitch = Math.max(0.2, Math.min(1.25, rotRef.current.pitch + dy * 0.006));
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
