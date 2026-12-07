import React, { useState } from 'react';
import { Snowflake } from 'lucide-react';
import { ICE_CORE_EPOCHS, IceCoreEpoch } from '../../data/glacialisData';
import { glacialisAudio } from '../../audio/WorldAudioEngines';

export const IceCoreLab: React.FC = () => {
  const [selectedEpoch, setSelectedEpoch] = useState<IceCoreEpoch>(ICE_CORE_EPOCHS[1]);
  const [coreAgeKyr, setCoreAgeKyr] = useState<number>(ICE_CORE_EPOCHS[1].ageKyr);

  // Smooth paleoclimate model across 0..800 kyr (100 kyr Milankovitch cycles)
  const getClimateAtAge = (kyr: number) => {
    if (kyr < 3) {
      return { co2: 422 - kyr * 45, temp: 1.2 - kyr * 0.4, depth: Math.round(12 + kyr * 25) };
    }
    const cycle =
      Math.cos(((kyr - 126) / 100) * Math.PI * 2) * 0.55 +
      Math.cos(((kyr - 21) / 41) * Math.PI * 2) * 0.25 +
      Math.sin((kyr / 23) * Math.PI * 2) * 0.15;
    const norm = Math.max(0, Math.min(1, (cycle + 0.95) / 1.9));
    return {
      co2: Math.round(182 + norm * 116),
      temp: +(-9.2 + norm * 11.8).toFixed(1),
      depth: Math.round(Math.pow(kyr / 800, 0.58) * 3270),
    };
  };

  const live = getClimateAtAge(coreAgeKyr);

  const selectEpoch = (epoch: IceCoreEpoch) => {
    setSelectedEpoch(epoch);
    setCoreAgeKyr(epoch.ageKyr);
    glacialisAudio.triggerSpecimenChime(470 + (epoch.co2Ppm - 180) * 0.45);
  };

  // Build SVG paleoclimate dual curve (CO2 + Temperature)
  const w = 620;
  const h = 165;
  const co2Pts: string[] = [];
  const tempPts: string[] = [];

  for (let i = 0; i <= 120; i++) {
    const kyr = (i / 120) * 800;
    const c = getClimateAtAge(kyr);
    const x = (i / 120) * w;
    const yCo2 = h - ((c.co2 - 165) / 270) * (h - 24) - 12;
    const yTemp = h - ((c.temp + 11) / 15) * (h - 24) - 12;
    co2Pts.push(`${x.toFixed(1)},${yCo2.toFixed(1)}`);
    tempPts.push(`${x.toFixed(1)},${yTemp.toFixed(1)}`);
  }

  const cursorX = (coreAgeKyr / 800) * w;

  return (
    <section className="lab-card" onClick={(e) => e.stopPropagation()}>
      <div className="lab-header">
        <div>
          <div className="lab-eyebrow is-glacier-kicker">
            <Snowflake size={13} />
            <span>PALEOCLIMATE ICE-CORE ARCHIVE · EPICA DOME C</span>
          </div>
          <h3 className="lab-title">800,000-Year Trapped Atmosphere Time Machine</h3>
          <p className="lab-subtitle">
            Scrub down three kilometers of Antarctic glacial strata to sample ancient air bubbles
            sealed during Earth’s ice ages and warm interglacials.
          </p>
        </div>
        <div className="lab-depth-readout">
          <span className="lab-depth-label">CORE AGE</span>
          <span className="lab-depth-value">
            {coreAgeKyr === 0 ? 'PRESENT' : `${coreAgeKyr.toLocaleString()}`}
            {coreAgeKyr > 0 && <small> kyr BP</small>}
          </span>
        </div>
      </div>

      <div className="lab-slider-block">
        <div className="lab-slider-meta">
          <span>0 KYR · SURFACE FIRN</span>
          <span style={{ color: '#7dd3fc' }}>
            BOREHOLE DEPTH: {live.depth.toLocaleString()} m
          </span>
          <span>800 KYR · BASAL BEDROCK</span>
        </div>
        <input
          type="range"
          min={0}
          max={800}
          step={1}
          value={coreAgeKyr}
          onChange={(e) => setCoreAgeKyr(Number(e.target.value))}
          className="abyss-slider is-glacier-slider"
        />
      </div>

      <div className="spectrometer-svg-shell">
        <svg viewBox={`0 0 ${w} ${h}`} className="spectrometer-svg" role="img" aria-label="800,000 year CO2 and temperature ice core graph">
          <line x1="0" y1={h * 0.5} x2={w} y2={h * 0.5} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 5" />
          <polyline fill="none" stroke="#5eead4" strokeWidth="1.9" points={tempPts.join(' ')} opacity="0.82" />
          <polyline fill="none" stroke="#7dd3fc" strokeWidth="2.1" points={co2Pts.join(' ')} />
          <line x1={cursorX} y1="6" x2={cursorX} y2={h - 6} stroke="#f8fafc" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={cursorX} cy={h - ((live.co2 - 165) / 270) * (h - 24) - 12} r="4.5" fill="#7dd3fc" />
        </svg>
      </div>

      <div className="world-stat-grid is-three-col">
        <div className="world-stat-box">
          <span>TRAPPED CO₂</span>
          <strong style={{ color: '#7dd3fc' }}>{live.co2} ppm</strong>
        </div>
        <div className="world-stat-box">
          <span>ANTARCTIC TEMP ANOMALY</span>
          <strong style={{ color: '#5eead4' }}>
            {live.temp > 0 ? `+${live.temp}` : live.temp} °C
          </strong>
        </div>
        <div className="world-stat-box">
          <span>CORE STRATUM DEPTH</span>
          <strong>{live.depth.toLocaleString()} m</strong>
        </div>
      </div>

      <div className="world-preset-row">
        {ICE_CORE_EPOCHS.map((ep) => (
          <button
            key={ep.id}
            type="button"
            className={`world-preset-btn ${selectedEpoch.id === ep.id ? 'is-active is-glacier-preset' : ''}`}
            onClick={() => selectEpoch(ep)}
          >
            <span>{ep.ageKyr === 0 ? 'Present' : `${ep.ageKyr} kyr BP`}</span>
            <small>{ep.co2Ppm} ppm CO₂</small>
          </button>
        ))}
      </div>

      <div className="world-band-detail">
        <div className="world-band-title">
          <strong style={{ color: '#7dd3fc' }}>{selectedEpoch.label}</strong>
          <span>Dust Flux: {selectedEpoch.dustFlux}</span>
        </div>
        <p>{selectedEpoch.summary}</p>
      </div>
    </section>
  );
};
