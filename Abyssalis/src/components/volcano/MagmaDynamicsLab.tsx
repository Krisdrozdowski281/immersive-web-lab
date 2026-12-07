import React, { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { MAGMA_PRESETS, MagmaPreset } from '../../data/vulcanisData';
import { vulcanisAudio } from '../../audio/WorldAudioEngines';

export const MagmaDynamicsLab: React.FC = () => {
  const [preset, setPreset] = useState<MagmaPreset>(MAGMA_PRESETS[0]);
  const [silicaPct, setSilicaPct] = useState(MAGMA_PRESETS[0].silicaPct);
  const [gasPct, setGasPct] = useState(MAGMA_PRESETS[0].gasPct);
  const [tempC, setTempC] = useState(MAGMA_PRESETS[0].tempC);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ silicaPct, gasPct, tempC });

  useEffect(() => {
    stateRef.current = { silicaPct, gasPct, tempC };
  }, [silicaPct, gasPct, tempC]);

  const applyPreset = (p: MagmaPreset) => {
    setPreset(p);
    setSilicaPct(p.silicaPct);
    setGasPct(p.gasPct);
    setTempC(p.tempC);
    vulcanisAudio.triggerSpecimenChime(620 - (p.silicaPct - 45) * 2.5);
  };

  // Log10 viscosity (Pa·s) increases exponentially with silica and decreases with temp
  const logViscosity = +(1.5 + ((silicaPct - 45) / 30) * 6.4 + ((1220 - tempC) / 500) * 2.1).toFixed(1);
  const explosivityScore = Math.min(8, Math.max(0, Math.round((logViscosity - 2) * 0.6 + gasPct * 0.75)));
  const flowLabel =
    explosivityScore <= 2
      ? 'Fluid Effusive Pāhoehoe Rivers'
      : explosivityScore <= 4
        ? 'Strombolian / Vulcanian Ash Blasts'
        : explosivityScore <= 6
          ? 'High-Viscosity Plinian Column'
          : 'Caldera-Forming Super-Eruption';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 620;
    let height = 300;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width || 620);
      height = Math.max(240, rect.height || 300);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const bubbles = Array.from({ length: 48 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 2 + (i % 5) * 1.9,
      phase: i * 1.17,
    }));

    const render = (now: number) => {
      const t = now * 0.001;
      const { silicaPct: si, gasPct: gas, tempC: temp } = stateRef.current;
      const fluidity = Math.max(0.12, 1 - (si - 45) / 34);
      const heatNorm = Math.max(0, Math.min(1, (temp - 720) / 500));

      ctx.fillStyle = '#090403';
      ctx.fillRect(0, 0, width, height);

      // Convective layered silicate melt ribbons
      const bands = 8;
      for (let b = 0; b < bands; b++) {
        const baseY = (b / bands) * height + 18;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 14) {
          const wave =
            Math.sin(x * 0.014 - t * (0.4 + fluidity * 2.2) + b * 0.9) * (10 + fluidity * 14) +
            Math.cos(x * 0.03 + t * (0.3 + fluidity) + b) * 5;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const r = Math.round(165 + heatNorm * 90);
        const g = Math.round(45 + heatNorm * 135 * ((b % 3) * 0.35 + 0.3));
        const bl = Math.round(16 + heatNorm * 28);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${0.34 + (b % 2) * 0.18})`;
        ctx.lineWidth = 14 - b * 0.6;
        ctx.stroke();
      }

      // Trapped volatile gas bubbles expanding under pressure
      const activeCount = Math.round(8 + (gas / 6.5) * 40);
      for (let i = 0; i < activeCount; i++) {
        const b = bubbles[i];
        const riseRate = 0.03 + fluidity * 0.16;
        const by = (((b.y - t * riseRate) % 1) + 1) % 1;
        const bx = b.x + Math.sin(t * 1.4 + b.phase) * 0.02 * fluidity;
        const radius = b.r * (0.65 + (gas / 6.5) * 0.9) * (1.2 - by * 0.45);

        ctx.strokeStyle = `rgba(254, 240, 138, ${0.42 + (1 - fluidity) * 0.45})`;
        ctx.fillStyle = `rgba(249, 115, 22, ${0.14 + heatNorm * 0.16})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx * width, by * height, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(254, 215, 102, 0.85)';
      ctx.fillText(
        `RHEOLOGY STREAM · SiO₂ ${si}% · FLUIDITY ${(fluidity * 100).toFixed(0)}% · GAS VOLATILES ${gas.toFixed(1)}%`,
        14,
        22
      );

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
            <Flame size={13} />
            <span>INTERACTIVE VOLCANOLOGY LAB · SILICATE RHEOLOGY</span>
          </div>
          <h3 className="lab-title">Magma Viscosity &amp; Eruption Dynamics</h3>
          <p className="lab-subtitle">
            Silica polymer chains control whether magma pours gently as glowing Hawaiian basalt
            rivers or locks volatile gas into an explosive Plinian eruption.
          </p>
        </div>
        <div className="lab-depth-readout">
          <span className="lab-depth-label">EXPLOSIVITY</span>
          <span className="lab-depth-value">
            VEI {explosivityScore} <small>/ 8</small>
          </span>
        </div>
      </div>

      <div className="world-preset-row">
        {MAGMA_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`world-preset-btn ${preset.id === p.id ? 'is-active is-volcano-preset' : ''}`}
            onClick={() => applyPreset(p)}
          >
            <span>{p.name}</span>
            <small>{p.silicaPct}% SiO₂</small>
          </button>
        ))}
      </div>

      <div className="world-lab-grid">
        <div className="sonar-canvas-shell is-volcano-shell">
          <canvas ref={canvasRef} className="sonar-3d-canvas" style={{ height: '300px' }} />
        </div>

        <div className="world-lab-controls">
          <div className="world-control-group">
            <div className="world-control-head">
              <span>SILICA CONTENT (SiO₂)</span>
              <strong>{silicaPct}%</strong>
            </div>
            <input
              type="range"
              min={45}
              max={75}
              step={1}
              value={silicaPct}
              onChange={(e) => setSilicaPct(Number(e.target.value))}
              className="abyss-slider is-volcano-slider"
            />
          </div>

          <div className="world-control-group">
            <div className="world-control-head">
              <span>DISSOLVED VOLATILES (H₂O / CO₂)</span>
              <strong>{gasPct.toFixed(1)} wt%</strong>
            </div>
            <input
              type="range"
              min={0.5}
              max={6.5}
              step={0.1}
              value={gasPct}
              onChange={(e) => setGasPct(Number(e.target.value))}
              className="abyss-slider is-volcano-slider"
            />
          </div>

          <div className="world-control-group">
            <div className="world-control-head">
              <span>CHAMBER TEMPERATURE</span>
              <strong>{tempC} °C</strong>
            </div>
            <input
              type="range"
              min={720}
              max={1220}
              step={10}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="abyss-slider is-volcano-slider"
            />
          </div>

          <div className="world-stat-grid">
            <div className="world-stat-box">
              <span>VISCOSITY (LOG₁₀)</span>
              <strong style={{ color: '#fbbf24' }}>10^{logViscosity} Pa·s</strong>
            </div>
            <div className="world-stat-box">
              <span>ERUPTION REGIME</span>
              <strong style={{ color: '#f97316' }}>{flowLabel}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
