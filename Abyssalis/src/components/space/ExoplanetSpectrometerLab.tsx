import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { SPECTRAL_BANDS, SpectralBand } from '../../data/astralisData';
import { astralisAudio } from '../../audio/WorldAudioEngines';

export const ExoplanetSpectrometerLab: React.FC = () => {
  const [activeBand, setActiveBand] = useState<SpectralBand>(SPECTRAL_BANDS[1]);
  const [cloudOpacity, setCloudOpacity] = useState<number>(28);

  const selectBand = (band: SpectralBand) => {
    setActiveBand(band);
    astralisAudio.triggerSpecimenChime(band.wavelengthNmEquivalent);
  };

  // Build SVG transmission curve from 0.4 um to 5.0 um
  const width = 620;
  const height = 180;
  const points: string[] = [];
  const damping = 1 - cloudOpacity * 0.0065;

  for (let i = 0; i <= 140; i++) {
    const um = 0.4 + (i / 140) * 4.6;
    let dip = 0;
    for (const b of SPECTRAL_BANDS) {
      const dist = (um - b.wavelengthUm) / 0.14;
      dip += b.absorptionDepth * damping * Math.exp(-dist * dist);
    }
    const noise = Math.sin(i * 1.9) * 0.015;
    const transmission = Math.max(0.08, Math.min(0.98, 0.92 - dip * 0.72 + noise));
    const x = (i / 140) * width;
    const y = height - transmission * (height - 26) - 10;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <section className="lab-card" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header">
        <div>
          <div className="lab-eyebrow is-space-kicker">
            <Activity size={13} />
            <span>INFRARED TRANSMISSION SPECTROSCOPY · 0.4 μm – 5.0 μm</span>
          </div>
          <h3 className="lab-title">Biosignature Atmospheric Spectrometer</h3>
          <p className="lab-subtitle">
            When an exoplanet transits in front of its star, starlight filters through its upper
            atmosphere. Specific molecules carve distinct absorption troughs into the spectrum.
          </p>
        </div>
        <div className="lab-depth-readout">
          <span className="lab-depth-label">CLOUD HAZE</span>
          <span className="lab-depth-value">
            {cloudOpacity} <small>%</small>
          </span>
        </div>
      </div>

      <div className="lab-slider-block">
        <div className="lab-slider-meta">
          <span>CLEAR UPPER ATMOSPHERE</span>
          <span style={{ color: activeBand.colorHex }}>
            ACTIVE LINE: {activeBand.formula} AT {activeBand.wavelengthUm.toFixed(2)} μm
          </span>
          <span>DENSE AEROSOL DECK</span>
        </div>
        <input
          type="range"
          min={0}
          max={85}
          value={cloudOpacity}
          onChange={(e) => setCloudOpacity(Number(e.target.value))}
          className="abyss-slider is-space-slider"
        />
      </div>

      <div className="spectrometer-svg-shell">
        <svg viewBox={`0 0 ${width} ${height}`} className="spectrometer-svg" role="img" aria-label="Atmospheric transmission spectrum">
          <defs>
            <linearGradient id="specLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="50%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#f5b942" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal baseline */}
          <line x1="0" y1="22" x2={width} y2="22" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 5" />
          <line x1="0" y1="95" x2={width} y2="95" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />

          {/* Vertical markers for each biosignature molecule */}
          {SPECTRAL_BANDS.map((band) => {
            const x = ((band.wavelengthUm - 0.4) / 4.6) * width;
            const isSel = band.id === activeBand.id;
            return (
              <g key={band.id} style={{ cursor: 'pointer' }} onClick={() => selectBand(band)}>
                <line
                  x1={x}
                  y1={8}
                  x2={x}
                  y2={height - 6}
                  stroke={band.colorHex}
                  strokeOpacity={isSel ? 0.78 : 0.25}
                  strokeWidth={isSel ? 1.8 : 1}
                />
                <text
                  x={x}
                  y={16}
                  textAnchor="middle"
                  fill={band.colorHex}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {band.formula}
                </text>
              </g>
            );
          })}

          <polyline
            fill="none"
            stroke="url(#specLineGrad)"
            strokeWidth="2.2"
            points={points.join(' ')}
          />
        </svg>
      </div>

      <div className="world-preset-row">
        {SPECTRAL_BANDS.map((band) => (
          <button
            key={band.id}
            type="button"
            className={`world-preset-btn ${activeBand.id === band.id ? 'is-active is-space-preset' : ''}`}
            onClick={() => selectBand(band)}
          >
            <span style={{ color: band.colorHex }}>{band.formula}</span>
            <small>{band.wavelengthUm.toFixed(2)} μm</small>
          </button>
        ))}
      </div>

      <div className="world-band-detail">
        <div className="world-band-title">
          <strong style={{ color: activeBand.colorHex }}>{activeBand.molecule}</strong>
          <span>Absorption Depth: {Math.round(activeBand.absorptionDepth * damping * 100)}%</span>
        </div>
        <p>{activeBand.biosignatureSignificance}</p>
      </div>
    </section>
  );
};
