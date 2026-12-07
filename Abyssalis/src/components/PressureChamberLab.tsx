import React, { useState } from 'react';
import { Gauge, ShieldAlert } from 'lucide-react';
import {
  DEPTH_MILESTONES,
  MAX_DEPTH_M,
  depthToPressureAtm,
  depthToPressureMpa,
  depthToTemperatureC,
} from '../data/oceanData';

export const PressureChamberLab: React.FC = () => {
  const [simDepth, setSimDepth] = useState<number>(10935);

  const atm = depthToPressureAtm(simDepth);
  const mpa = depthToPressureMpa(simDepth);
  const psi = atm * 14.6959;
  const temp = depthToTemperatureC(simDepth);

  // Grade-5 Titanium 90mm thick personnel sphere radial inward elastic contraction (mm)
  // Scales linearly with hydrostatic pressure up to ~1.94mm at Challenger Deep
  const hullContractionMm = (simDepth / MAX_DEPTH_M) * 1.94;
  // Seawater volumetric density increase (~4.96% at 10,935m)
  const waterCompressionPct = (simDepth / MAX_DEPTH_M) * 4.96;
  // Iconic ROV Polystyrene Cup linear shrinkage scale (1.0 -> 0.44 linear, ~8.5% original volume)
  const cupScale = 1 - Math.pow(simDepth / MAX_DEPTH_M, 0.52) * 0.56;
  // Equivalent metric tons pressing on every square meter
  const tonsPerSqMeter = (mpa * 1000) / 9.80665;
  // Equivalent adult African elephants (~6 tons) balanced on a single square inch? Better: ~8 tons per sq inch!
  const tonsPerSqInch = psi / 2000;

  const stressNorm = simDepth / MAX_DEPTH_M;
  const activeMilestone = DEPTH_MILESTONES.reduce((closest, m) =>
    Math.abs(m.depthM - simDepth) < Math.abs(closest.depthM - simDepth) ? m : closest
  );

  return (
    <div className="lab-panel pressure-lab" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header">
        <div>
          <span className="lab-kicker">
            <Gauge size={12} />
            HYDROSTATIC COMPRESSION CHAMBER · 0m → 10,935m
          </span>
          <h3 className="lab-title">The Weight of an Entire Ocean</h3>
          <p className="lab-subtitle">
            Every ten meters of descent adds another atmosphere of crushing force. Scrub depth below
            to witness how hadal pressure elastically compresses solid titanium hulls and shrinks
            polystyrene foam cups to miniature thimbles.
          </p>
        </div>
      </div>

      {/* Depth Scrubber + Preset Landmarks */}
      <div className="pressure-controls">
        <div className="pressure-slider-head">
          <span className="pressure-depth-display">
            {simDepth.toLocaleString()} <small>METERS</small>
          </span>
          <span className="pressure-nearest-tag">
            NEAR: {activeMilestone.label.toUpperCase()}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={MAX_DEPTH_M}
          step={15}
          value={simDepth}
          onChange={(e) => setSimDepth(Number(e.target.value))}
          className="abyss-slider pressure-slider"
          aria-label="Simulated hydrostatic depth"
        />

        <div className="milestone-chips">
          {DEPTH_MILESTONES.map((m) => (
            <button
              key={m.label}
              type="button"
              className={`milestone-chip ${Math.abs(simDepth - m.depthM) < 120 ? 'is-active' : ''}`}
              onClick={() => setSimDepth(m.depthM)}
            >
              <span>{m.label}</span>
              <small>{m.depthM.toLocaleString()}m</small>
            </button>
          ))}
        </div>
      </div>

      {/* Visual Compression Chamber + Precision Readouts */}
      <div className="pressure-grid">
        {/* Left: Live Animated Titanium Sphere & Styrofoam Cup Compression Chamber */}
        <div className="chamber-visual">
          <div className="chamber-visual-col">
            <span className="chamber-label">90mm GRADE-5 TITANIUM HULL</span>
            <svg viewBox="0 0 200 200" className="chamber-svg" aria-label="Titanium hull compression diagram">
              {/* Original unstressed outline */}
              <circle
                cx="100"
                cy="100"
                r="66"
                fill="none"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              {/* Compressed hull */}
              <circle
                cx="100"
                cy="100"
                r={66 - stressNorm * 9}
                fill={`rgba(34, 211, 238, ${0.06 + stressNorm * 0.14})`}
                stroke={stressNorm > 0.7 ? '#67e8f9' : '#38bdf8'}
                strokeWidth="3.5"
              />
              {/* Inner crew compartment */}
              <circle
                cx="100"
                cy="100"
                r={52 - stressNorm * 9}
                fill="rgba(2, 6, 16, 0.85)"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="1"
              />

              {/* 8 Inward Hydrostatic Pressure Vectors */}
              {Array.from({ length: 8 }).map((_, idx) => {
                const angle = (idx / 8) * Math.PI * 2;
                const outerR = 94 - stressNorm * 5;
                const innerR = 72 - stressNorm * 9;
                const x1 = 100 + Math.cos(angle) * outerR;
                const y1 = 100 + Math.sin(angle) * outerR;
                const x2 = 100 + Math.cos(angle) * innerR;
                const y2 = 100 + Math.sin(angle) * innerR;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={stressNorm > 0.75 ? '#c084fc' : '#22d3ee'}
                    strokeWidth={1 + stressNorm * 1.4}
                    strokeLinecap="round"
                    opacity={0.25 + stressNorm * 0.75}
                  />
                );
              })}

              <text
                x="100"
                y="96"
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="14"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="500"
              >
                -{hullContractionMm.toFixed(2)}mm
              </text>
              <text
                x="100"
                y="113"
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.75)"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                RADIAL SHRINK
              </text>
            </svg>
          </div>

          <div className="chamber-visual-col">
            <span className="chamber-label">ROV POLYSTYRENE CUP TEST</span>
            <svg viewBox="0 0 200 200" className="chamber-svg" aria-label="Polystyrene cup shrinkage under ocean pressure">
              {/* Surface size ghost reference cup */}
              <polygon
                points="62,48 138,48 126,154 74,154"
                fill="none"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeDasharray="3 4"
                strokeWidth="1.2"
              />
              {/* Compressed cup anchored at bottom */}
              <g
                transform={`translate(100, 154) scale(${cupScale.toFixed(3)}) translate(-100, -154)`}
              >
                <polygon
                  points="62,48 138,48 126,154 74,154"
                  fill="rgba(226, 232, 240, 0.14)"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                />
                <line
                  x1="60"
                  y1="48"
                  x2="140"
                  y2="48"
                  stroke="#67e8f9"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <text
                  x="100"
                  y="108"
                  textAnchor="middle"
                  fill="rgba(103, 232, 249, 0.85)"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  WHOI
                </text>
              </g>
              <text
                x="100"
                y="178"
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.75)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                VOLUME: {Math.round(Math.pow(cupScale, 3) * 100)}% OF SURFACE
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Scientific Telemetry Cards */}
        <div className="pressure-metrics">
          <div className="p-metric-card is-primary">
            <span className="p-metric-label">HYDROSTATIC PRESSURE</span>
            <div className="p-metric-value">
              {atm.toFixed(1)} <small>ATM</small>
            </div>
            <div className="p-metric-sub">
              {mpa.toFixed(1)} MPa · {Math.round(psi).toLocaleString()} PSI
            </div>
          </div>

          <div className="p-metric-row">
            <div className="p-metric-card">
              <span className="p-metric-label">LOAD / SQ. INCH</span>
              <div className="p-metric-value-sm">{tonsPerSqInch.toFixed(2)} tons</div>
              <div className="p-metric-sub">
                {Math.round(tonsPerSqMeter).toLocaleString()} t / m²
              </div>
            </div>
            <div className="p-metric-card">
              <span className="p-metric-label">WATER DENSITY</span>
              <div className="p-metric-value-sm">+{waterCompressionPct.toFixed(2)}%</div>
              <div className="p-metric-sub">Temp: {temp.toFixed(1)} °C</div>
            </div>
          </div>

          <div className="p-milestone-note">
            <ShieldAlert size={15} />
            <div>
              <strong>{activeMilestone.label}</strong>
              <span>{activeMilestone.detail}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
