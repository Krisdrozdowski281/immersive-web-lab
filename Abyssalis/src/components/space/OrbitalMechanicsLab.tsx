import React, { useEffect, useRef, useState } from 'react';
import { Orbit, Sparkles } from 'lucide-react';
import { EXOPLANET_PRESETS, ExoplanetPreset } from '../../data/astralisData';
import { astralisAudio } from '../../audio/WorldAudioEngines';

export const OrbitalMechanicsLab: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<ExoplanetPreset>(EXOPLANET_PRESETS[0]);
  const [stellarMass, setStellarMass] = useState<number>(EXOPLANET_PRESETS[0].stellarMassSolar);
  const [semiMajorAu, setSemiMajorAu] = useState<number>(EXOPLANET_PRESETS[0].semiMajorAxisAu);
  const [eccentricity, setEccentricity] = useState<number>(EXOPLANET_PRESETS[0].eccentricity);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paramsRef = useRef({
    stellarMass,
    semiMajorAu,
    eccentricity,
    planetColor: selectedPreset.planetColor,
    starColor: selectedPreset.starColor,
  });

  useEffect(() => {
    paramsRef.current = {
      stellarMass,
      semiMajorAu,
      eccentricity,
      planetColor: selectedPreset.planetColor,
      starColor: selectedPreset.starColor,
    };
  }, [stellarMass, semiMajorAu, eccentricity, selectedPreset]);

  const applyPreset = (preset: ExoplanetPreset) => {
    setSelectedPreset(preset);
    setStellarMass(preset.stellarMassSolar);
    setSemiMajorAu(preset.semiMajorAxisAu);
    setEccentricity(preset.eccentricity);
    astralisAudio.triggerSpecimenChime(520);
  };

  // Main-sequence stellar luminosity approximation: L ~ M^3.5 (with smooth low-mass M-dwarf floor)
  const luminositySolar =
    stellarMass < 0.43
      ? 0.23 * Math.pow(stellarMass, 2.3)
      : Math.pow(stellarMass, 3.5);
  const hzInnerAu = Math.sqrt(luminositySolar / 1.1);
  const hzOuterAu = Math.sqrt(luminositySolar / 0.53);

  // Kepler's 3rd Law: P = sqrt(a^3 / M) in Earth years -> days
  const orbitalPeriodDays = Math.sqrt(Math.pow(semiMajorAu, 3) / Math.max(0.05, stellarMass)) * 365.25;

  // Equilibrium temperature T_eq = 278.5 * (L^0.25) / sqrt(a) * (1 - A)^0.25
  const eqTempK = Math.round(
    278.5 * Math.pow(luminositySolar, 0.25) / Math.sqrt(Math.max(0.015, semiMajorAu)) * Math.pow(1 - 0.3, 0.25)
  );
  const eqTempC = eqTempK - 273;

  const insolationEarth = luminositySolar / Math.pow(Math.max(0.015, semiMajorAu), 2);
  const isHabitable = semiMajorAu >= hzInnerAu * 0.85 && semiMajorAu <= hzOuterAu * 1.15;
  const zoneStatus =
    semiMajorAu < hzInnerAu * 0.85
      ? 'Too Hot · Runaway Greenhouse'
      : semiMajorAu > hzOuterAu * 1.15
        ? 'Too Cold · Global Cryosphere'
        : 'Inside Liquid-Water Habitable Zone';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 620;
    let height = 360;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width || 620);
      height = Math.max(260, rect.height || 360);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (now: number) => {
      const t = now * 0.001;
      const { stellarMass: m, semiMajorAu: a, eccentricity: e, planetColor, starColor } = paramsRef.current;

      ctx.fillStyle = '#03060c';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      const lum = m < 0.43 ? 0.23 * Math.pow(m, 2.3) : Math.pow(m, 3.5);
      const hzIn = Math.sqrt(lum / 1.1);
      const hzOut = Math.sqrt(lum / 0.53);

      const maxScaleAu = Math.max(a * (1 + e) * 1.25, hzOut * 1.35, 0.08);
      const pxPerAu = (Math.min(width, height) * 0.42) / maxScaleAu;

      // Habitable Zone annulus ring
      const rIn = hzIn * pxPerAu;
      const rOut = hzOut * pxPerAu;
      const hzGrad = ctx.createRadialGradient(cx, cy, rIn * 0.85, cx, cy, rOut * 1.08);
      hzGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      hzGrad.addColorStop(0.22, 'rgba(52, 211, 153, 0.14)');
      hzGrad.addColorStop(0.8, 'rgba(94, 234, 212, 0.12)');
      hzGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = hzGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, rOut * 1.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Keplerian ellipse with star at one focus
      const rx = a * pxPerAu;
      const ry = a * Math.sqrt(1 - e * e) * pxPerAu;
      const focusShift = a * e * pxPerAu;
      const ellipseCx = cx - focusShift;

      ctx.strokeStyle = 'rgba(245, 185, 66, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(ellipseCx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Host star at focus (cx, cy)
      const starR = 7 + Math.pow(m, 0.45) * 9;
      const starHalo = ctx.createRadialGradient(cx, cy, starR * 0.3, cx, cy, starR * 3.8);
      starHalo.addColorStop(0, '#ffffff');
      starHalo.addColorStop(0.25, starColor);
      starHalo.addColorStop(0.65, 'rgba(245, 185, 66, 0.14)');
      starHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = starHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, starR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Solve eccentric anomaly E from mean anomaly M for physically accurate Kepler speed (faster at periapsis!)
      const angularRate = Math.min(2.6, Math.max(0.35, 0.85 / Math.sqrt(Math.max(0.05, a))));
      const M = (t * angularRate) % (Math.PI * 2);
      let E = M;
      for (let iter = 0; iter < 4; iter++) {
        E = M + e * Math.sin(E);
      }

      const px = ellipseCx + rx * Math.cos(E);
      const py = cy + ry * Math.sin(E);

      // Radius vector line from star to planet
      ctx.strokeStyle = 'rgba(148, 200, 238, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Planet orbital wake trail
      ctx.strokeStyle = planetColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let k = 0; k < 20; k++) {
        const backE = E - k * 0.045;
        const tx = ellipseCx + rx * Math.cos(backE);
        const ty = cy + ry * Math.sin(backE);
        if (k === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.globalAlpha = 0.42;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Exoplanet body
      const pGlow = ctx.createRadialGradient(px, py, 2, px, py, 16);
      pGlow.addColorStop(0, '#ffffff');
      pGlow.addColorStop(0.35, planetColor);
      pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = planetColor;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Corner HUD legend
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(94, 234, 212, 0.78)';
      ctx.fillText(`HABITABLE BELT: ${hzIn.toFixed(3)} – ${hzOut.toFixed(3)} AU`, 14, 22);
      ctx.fillStyle = 'rgba(245, 185, 66, 0.72)';
      ctx.fillText(`KEPLERIAN SPEED: FASTEST AT PERIAPSIS`, 14, height - 14);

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
          <div className="lab-eyebrow is-space-kicker">
            <Orbit size={13} />
            <span>INTERACTIVE ASTROPHYSICS LAB · KEPLERIAN MECHANICS</span>
          </div>
          <h3 className="lab-title">Exoplanet Orbit &amp; Habitable Zone Simulator</h3>
          <p className="lab-subtitle">
            Tune host-star mass, orbital radius, and eccentricity in real time to observe Kepler’s
            second law and determine whether liquid water can survive on the planet’s surface.
          </p>
        </div>
        <div className="lab-depth-readout">
          <span className="lab-depth-label">EQUILIBRIUM TEMP</span>
          <span className="lab-depth-value">
            {eqTempK} <small>K ({eqTempC > 0 ? `+${eqTempC}` : eqTempC}°C)</small>
          </span>
        </div>
      </div>

      {/* Exoplanet Preset Selector */}
      <div className="world-preset-row">
        {EXOPLANET_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`world-preset-btn ${selectedPreset.id === p.id ? 'is-active is-space-preset' : ''}`}
            onClick={() => applyPreset(p)}
          >
            <span>{p.name}</span>
            <small>{p.distanceLy === 0 ? '0 ly' : `${p.distanceLy} ly`}</small>
          </button>
        ))}
      </div>

      <div className="world-lab-grid">
        <div className="sonar-canvas-shell is-space-shell">
          <canvas ref={canvasRef} className="sonar-3d-canvas" style={{ height: '350px' }} />
        </div>

        <div className="world-lab-controls">
          <div className="world-control-group">
            <div className="world-control-head">
              <span>HOST STELLAR MASS</span>
              <strong>{stellarMass.toFixed(2)} M☉</strong>
            </div>
            <input
              type="range"
              min={0.08}
              max={1.6}
              step={0.01}
              value={stellarMass}
              onChange={(e) => setStellarMass(Number(e.target.value))}
              className="abyss-slider is-space-slider"
            />
          </div>

          <div className="world-control-group">
            <div className="world-control-head">
              <span>SEMI-MAJOR AXIS (ORBIT RADIUS)</span>
              <strong>{semiMajorAu < 0.1 ? semiMajorAu.toFixed(3) : semiMajorAu.toFixed(2)} AU</strong>
            </div>
            <input
              type="range"
              min={0.02}
              max={1.8}
              step={0.005}
              value={semiMajorAu}
              onChange={(e) => setSemiMajorAu(Number(e.target.value))}
              className="abyss-slider is-space-slider"
            />
          </div>

          <div className="world-control-group">
            <div className="world-control-head">
              <span>ORBITAL ECCENTRICITY</span>
              <strong>e = {eccentricity.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min={0}
              max={0.65}
              step={0.01}
              value={eccentricity}
              onChange={(e) => setEccentricity(Number(e.target.value))}
              className="abyss-slider is-space-slider"
            />
          </div>

          <div className="world-stat-grid">
            <div className="world-stat-box">
              <span>ORBITAL PERIOD</span>
              <strong>
                {orbitalPeriodDays < 400
                  ? `${orbitalPeriodDays.toFixed(1)} days`
                  : `${(orbitalPeriodDays / 365.25).toFixed(2)} yr`}
              </strong>
            </div>
            <div className="world-stat-box">
              <span>INSOLATION FLUX</span>
              <strong>{insolationEarth < 10 ? insolationEarth.toFixed(2) : Math.round(insolationEarth)}× S⊕</strong>
            </div>
          </div>

          <div className={`world-verdict-box ${isHabitable ? 'is-habitable' : 'is-extreme'}`}>
            <Sparkles size={14} />
            <div>
              <strong>{zoneStatus}</strong>
              <p>{selectedPreset.summary}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
