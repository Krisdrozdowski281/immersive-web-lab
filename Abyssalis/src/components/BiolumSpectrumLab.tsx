import React, { useState } from 'react';
import { Sparkles, Waves } from 'lucide-react';
import { BIOLUM_SPECTRA, BiolumSpectrum } from '../data/oceanData';
import { hydrophone } from '../audio/HydrophoneEngine';

interface BiolumSpectrumLabProps {
  onSelectAccent?: (hex: string) => void;
}

const SOLAR_BANDS = [
  { name: 'Violet', nm: 415, color: '#818cf8', k: 0.017 },
  { name: 'Blue', nm: 470, color: '#22d3ee', k: 0.0095 },
  { name: 'Green', nm: 520, color: '#34d399', k: 0.025 },
  { name: 'Yellow', nm: 580, color: '#facc15', k: 0.092 },
  { name: 'Orange', nm: 615, color: '#fb923c', k: 0.27 },
  { name: 'Red', nm: 680, color: '#f43f5e', k: 0.48 },
];

export const BiolumSpectrumLab: React.FC<BiolumSpectrumLabProps> = ({
  onSelectAccent,
}) => {
  const [selected, setSelected] = useState<BiolumSpectrum>(BIOLUM_SPECTRA[1]);
  const [filterDepthM, setFilterDepthM] = useState<number>(45);

  const handleSelect = (spec: BiolumSpectrum) => {
    setSelected(spec);
    hydrophone.triggerBiolumChime(spec.wavelengthNm);
    onSelectAccent?.(spec.colorHex);
  };

  // Compute Beer-Lambert transmission curve points for the selected emission over 0..120m
  const buildCurvePath = (k: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 100; x += 4) {
      const distM = (x / 100) * 120;
      const transmission = Math.exp(-k * distM); // 0..1
      const svgX = 28 + (x / 100) * 352;
      const svgY = 148 - transmission * 120;
      pts.push(`${x === 0 ? 'M' : 'L'} ${svgX.toFixed(1)} ${svgY.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const selectedPath = buildCurvePath(selected.attenuationCoeff);
  const selectedArea = `${selectedPath} L 380 148 L 28 148 Z`;

  return (
    <div className="lab-panel biolum-lab">
      <div className="lab-header">
        <div>
          <span className="lab-kicker">
            <Sparkles size={12} />
            OPTICAL PHYSICS LABORATORY · 1,000m – 4,000m
          </span>
          <h3 className="lab-title">The Architecture of Living Light</h3>
          <p className="lab-subtitle">
            Seawater behaves as a razor-sharp optical filter. Red photons are absorbed within ten meters,
            leaving 472nm pelagic cyan as the universal language of the deep sea—with one extraordinary
            evolutionary exception.
          </p>
        </div>
      </div>

      {/* Wavelength Selector Pills */}
      <div className="spectrum-selector" role="tablist" aria-label="Bioluminescent Wavelengths">
        {BIOLUM_SPECTRA.map((spec) => {
          const active = spec.id === selected.id;
          return (
            <button
              key={spec.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`spectrum-pill ${active ? 'is-active' : ''}`}
              style={{
                ['--spec-color' as string]: spec.colorHex,
                ['--spec-glow' as string]: spec.glowRgba,
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect(spec);
              }}
            >
              <span className="spectrum-swatch" />
              <span className="spectrum-nm">{spec.wavelengthNm} nm</span>
              <span className="spectrum-name">{spec.name}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Column Lab Content: Attenuation Chart + Live Depth Sunlight Filter */}
      <div className="biolum-grid">
        {/* Left: Selected Emission Readout + Seawater Propagation Curve */}
        <div
          className="biolum-card"
          style={{
            boxShadow: `inset 0 0 60px ${selected.colorHex}14`,
            borderColor: `${selected.colorHex}3a`,
          }}
        >
          <div className="biolum-card-top">
            <div>
              <div className="biolum-wavelength-big" style={{ color: selected.colorHex }}>
                {selected.wavelengthNm}
                <small>nm</small>
              </div>
              <div className="biolum-organism">{selected.organism}</div>
            </div>
            <div className="biolum-chem-badge">{selected.chemistry}</div>
          </div>

          <p className="biolum-role">{selected.ecologicalRole}</p>

          {/* Beer-Lambert Propagation Graph */}
          <div className="attenuation-graph-wrap">
            <div className="graph-caption">
              <span>PHOTON SURVIVAL IN CLEAR SEAWATER (0m → 120m DISTANCE)</span>
              <span style={{ color: selected.colorHex }}>
                @50m: {selected.transmissionAt50m < 0.01 ? '<0.001%' : `${selected.transmissionAt50m}%`}
              </span>
            </div>

            <svg viewBox="0 0 400 172" className="attenuation-svg" role="img" aria-label="Light attenuation curve">
              <defs>
                <linearGradient id={`area-${selected.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={selected.colorHex} stopOpacity="0.45" />
                  <stop offset="100%" stopColor={selected.colorHex} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Grid lines */}
              {[28, 68, 108, 148].map((y, idx) => (
                <g key={y}>
                  <line
                    x1="28"
                    y1={y}
                    x2="380"
                    y2={y}
                    stroke="rgba(148, 163, 184, 0.14)"
                    strokeDasharray="2 4"
                  />
                  <text
                    x="22"
                    y={y + 3}
                    textAnchor="end"
                    fill="rgba(148, 163, 184, 0.55)"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {100 - idx * 33 < 10 ? '0%' : `${100 - idx * 33}%`}
                  </text>
                </g>
              ))}

              {/* Ghost reference curve for 472nm cyan */}
              <path
                d={buildCurvePath(0.009)}
                fill="none"
                stroke="rgba(34, 211, 238, 0.25)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Selected wavelength area & luminous stroke */}
              <path d={selectedArea} fill={`url(#area-${selected.id})`} />
              <path
                d={selectedPath}
                fill="none"
                stroke={selected.colorHex}
                strokeWidth="2.4"
                style={{ filter: `drop-shadow(0 0 6px ${selected.colorHex})` }}
              />

              {/* X-axis markers */}
              {[0, 30, 60, 90, 120].map((m) => {
                const x = 28 + (m / 120) * 352;
                return (
                  <text
                    key={m}
                    x={x}
                    y="165"
                    textAnchor="middle"
                    fill="rgba(148, 163, 184, 0.55)"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {m}m
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Interactive Sunlight Spectral Extinction Scrubber */}
        <div className="biolum-card">
          <div className="filter-lab-head">
            <span className="filter-lab-kicker">
              <Waves size={12} />
              INTERACTIVE DEPTH EXTINCTION SIMULATOR
            </span>
            <span className="filter-depth-readout">{filterDepthM} m</span>
          </div>

          <p className="filter-lab-desc">
            Drag depth below to observe how solar wavelengths vanish sequentially from the water column.
            Notice why deep-sea crimson animals appear pitch black below 20 meters.
          </p>

          <input
            type="range"
            min={0}
            max={250}
            step={1}
            value={filterDepthM}
            onChange={(e) => setFilterDepthM(Number(e.target.value))}
            onClick={(e) => e.stopPropagation()}
            className="abyss-slider"
            aria-label="Simulated sunlight filtration depth in meters"
          />

          <div className="solar-bars">
            {SOLAR_BANDS.map((band) => {
              const survival = Math.exp(-band.k * filterDepthM) * 100;
              const pct = survival < 0.05 ? 0 : survival;
              return (
                <div key={band.name} className="solar-bar-row">
                  <div className="solar-bar-meta">
                    <span className="solar-bar-name">
                      <i
                        className="solar-dot"
                        style={{
                          backgroundColor: band.color,
                          opacity: Math.max(0.18, pct / 100),
                        }}
                      />
                      {band.name} <small>{band.nm}nm</small>
                    </span>
                    <span className="solar-bar-pct">
                      {pct === 0 ? 'EXTINCT' : pct < 1 ? `${pct.toFixed(2)}%` : `${pct.toFixed(0)}%`}
                    </span>
                  </div>
                  <div className="solar-bar-track">
                    <div
                      className="solar-bar-fill"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        backgroundColor: band.color,
                        boxShadow: pct > 2 ? `0 0 10px ${band.color}88` : 'none',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
