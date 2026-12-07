import React, { useState } from 'react';
import { Sun, Leaf } from 'lucide-react';
import {
  CANOPY_LIGHT_BANDS,
  MAX_ALTITUDE_M,
  altitudeToHumidityPct,
  altitudeToTempC,
  altitudeToSunlightPct,
} from '../../data/rainforestData';
import { rainforestAudio } from '../../audio/RainforestAudioEngine';

export const CanopyLightLab: React.FC = () => {
  const [simAltM, setSimAltM] = useState<number>(18);
  const [selectedBandId, setSelectedBandId] = useState<string>(CANOPY_LIGHT_BANDS[2].id);

  const selectedBand =
    CANOPY_LIGHT_BANDS.find((b) => b.id === selectedBandId) || CANOPY_LIGHT_BANDS[0];

  const foliageDepthM = MAX_ALTITUDE_M - simAltM;
  const totalPar = altitudeToSunlightPct(simAltM);
  const rh = altitudeToHumidityPct(simAltM);
  const temp = altitudeToTempC(simAltM);

  // Leaf-area-index extinction per wavelength
  const survivalForBand = (kPer10m: number) => {
    const val = 100 * Math.exp(-kPer10m * (foliageDepthM / 10));
    return val < 0.1 ? 0.1 : val;
  };

  const redPct = survivalForBand(0.61);
  const farRedPct = survivalForBand(0.24);
  const redFarRedRatio = (redPct / Math.max(0.1, farRedPct)).toFixed(2);

  const stratumLabel =
    simAltM >= 45
      ? 'EMERGENT CROWN'
      : simAltM >= 25
        ? 'UPPER CANOPY'
        : simAltM >= 5
          ? 'EMERALD UNDERSTORY'
          : 'FOREST FLOOR';

  return (
    <div className="lab-panel biolum-lab" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header">
        <div>
          <span className="lab-kicker is-forest-kicker">
            <Sun size={12} />
            PHOTOSYNTHETIC LIGHT ATTENUATION LAB · 70m → 0m
          </span>
          <h3 className="lab-title">How Leaves Filter the Equatorial Sun</h3>
          <p className="lab-subtitle">
            Just as ocean depth extinguishes sunlight, sixty meters of stacked chlorophyll leaves
            strip away 98.5% of solar energy—leaving forest-floor plants bathed in emerald and
            far-red twilight.
          </p>
        </div>
      </div>

      <div className="pressure-controls">
        <div className="pressure-slider-head">
          <span className="pressure-depth-display">
            {simAltM} <small>METERS ALTITUDE</small>
          </span>
          <span className="pressure-nearest-tag is-forest-tag">
            STRATUM: {stratumLabel}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={70}
          step={1}
          value={simAltM}
          onChange={(e) => setSimAltM(Number(e.target.value))}
          className="abyss-slider is-forest-slider"
          aria-label="Simulated canopy altitude in meters"
        />

        <div className="milestone-chips">
          {[
            { label: 'Emergent Crown', alt: 70 },
            { label: 'Upper Canopy Roof', alt: 38 },
            { label: 'Mid Understory', alt: 16 },
            { label: 'Mossy Forest Floor', alt: 1 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`milestone-chip ${Math.abs(simAltM - preset.alt) <= 3 ? 'is-active' : ''}`}
              onClick={() => {
                setSimAltM(preset.alt);
                rainforestAudio.triggerBotanicalChime(460 + (70 - preset.alt) * 2.5);
              }}
            >
              <span>{preset.label}</span>
              <small>{preset.alt}m</small>
            </button>
          ))}
        </div>
      </div>

      <div className="biolum-grid">
        {/* Left: Wavelength Survival Bars */}
        <div className="biolum-card">
          <div className="filter-lab-head">
            <span className="filter-lab-kicker is-forest-kicker">
              <Leaf size={12} />
              SPECTRAL CANOPY FILTRATION
            </span>
            <span className="filter-depth-readout">
              PAR: {totalPar < 1 ? totalPar.toFixed(2) : totalPar.toFixed(0)}%
            </span>
          </div>

          <div className="solar-bars">
            {CANOPY_LIGHT_BANDS.map((band) => {
              const pct = survivalForBand(band.canopyTransmission);
              const isSelected = band.id === selectedBand.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  className={`canopy-band-btn ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setSelectedBandId(band.id);
                    rainforestAudio.triggerBotanicalChime(520);
                  }}
                >
                  <div className="solar-bar-row">
                    <div className="solar-bar-meta">
                      <span className="solar-bar-name">
                        <i className="solar-dot" style={{ backgroundColor: band.colorHex }} />
                        {band.name} <small>{band.wavelengthLabel}</small>
                      </span>
                      <span className="solar-bar-pct">
                        {pct < 1 ? `${pct.toFixed(1)}%` : `${Math.round(pct)}%`}
                      </span>
                    </div>
                    <div className="solar-bar-track">
                      <div
                        className="solar-bar-fill"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: band.colorHex,
                          boxShadow: `0 0 10px ${band.colorHex}88`,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Microclimate Readout + Selected Band Adaptation */}
        <div
          className="biolum-card"
          style={{ borderColor: `${selectedBand.colorHex}44` }}
        >
          <div className="biolum-card-top">
            <div>
              <div className="biolum-wavelength-big" style={{ color: selectedBand.colorHex }}>
                {selectedBand.wavelengthLabel}
              </div>
              <div className="biolum-organism">{selectedBand.name}</div>
            </div>
            <div className="biolum-chem-badge">
              R : FR RATIO<br />
              <strong>{redFarRedRatio}</strong>
            </div>
          </div>

          <p className="biolum-role">{selectedBand.biologicalRole}</p>

          <div className="p-metric-row">
            <div className="p-metric-card">
              <span className="p-metric-label">RELATIVE HUMIDITY</span>
              <div className="p-metric-value-sm">{rh.toFixed(1)}%</div>
              <div className="p-metric-sub">Vapor saturation</div>
            </div>
            <div className="p-metric-card">
              <span className="p-metric-label">AIR TEMPERATURE</span>
              <div className="p-metric-value-sm">{temp.toFixed(1)} °C</div>
              <div className="p-metric-sub">Δ {(32 - temp).toFixed(1)}°C cooler than crown</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
