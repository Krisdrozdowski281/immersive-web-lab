import React, { useState } from 'react';
import { CloudRain, Droplets } from 'lucide-react';
import { CANOPY_CATHEDRAL_HOTSPOTS } from '../../data/rainforestData';
import { AnatomyHotspot } from '../../data/oceanData';
import { rainforestAudio } from '../../audio/RainforestAudioEngine';
import { resolveAssetUrl } from '../../worlds/types';

export const CanopyShowcase: React.FC = () => {
  const [activePin, setActivePin] = useState<AnatomyHotspot>(CANOPY_CATHEDRAL_HOTSPOTS[1]);
  const [vaporOverlay, setVaporOverlay] = useState(false);

  const selectPin = (pin: AnatomyHotspot) => {
    setActivePin(pin);
    rainforestAudio.triggerBotanicalChime(510);
  };

  return (
    <div className="vent-showcase" onClick={(e) => e.stopPropagation()}>
      <div className="vent-header">
        <div>
          <span className="lab-kicker is-forest-kicker">
            <CloudRain size={12} />
            FLYING RIVERS &amp; CANOPY ARCHITECTURE · 45m → 5m
          </span>
          <h3 className="lab-title">The Botanical Engine That Builds Its Own Rain</h3>
        </div>

        <button
          type="button"
          className={`hud-btn ${vaporOverlay ? 'is-forest-active' : ''}`}
          onClick={() => setVaporOverlay((v) => !v)}
        >
          <Droplets size={13} />
          <span>{vaporOverlay ? 'Vapor Flux View: ON' : 'Vapor Flux View'}</span>
        </button>
      </div>

      <div className={`vent-stage is-canopy-stage ${vaporOverlay ? 'is-vapor' : ''}`}>
        <img
          src={resolveAssetUrl('/images/rainforest/canopy-cathedral.jpg')}
          alt="Amazonian rainforest canopy cathedral with emergent Ceiba trees and morning sunbeams"
          className="vent-photo"
          decoding="async"
        />

        <div className="canopy-vapor-glow" aria-hidden="true" />

        {CANOPY_CATHEDRAL_HOTSPOTS.map((pin, idx) => {
          const isSelected = activePin.id === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              className={`anatomy-pin ${isSelected ? 'is-selected' : ''}`}
              style={{
                left: `${pin.x}%`,
                top: `${pin.y}%`,
                ['--pin-color' as string]: '#34d399',
              }}
              onClick={() => selectPin(pin)}
              onMouseEnter={() => selectPin(pin)}
              aria-label={`Inspect ${pin.label}`}
            >
              <span className="anatomy-pin-pulse" />
              <span className="anatomy-pin-core">{idx + 1}</span>
            </button>
          );
        })}

        <div className="vent-gradient-bar">
          <span>CROWN: 64% RH · 32°C</span>
          <div className="canopy-rh-bar" />
          <span>FLOOR: 98% RH · 23°C</span>
        </div>
      </div>

      <div className="vent-detail-strip">
        <div className="vent-tabs">
          {CANOPY_CATHEDRAL_HOTSPOTS.map((pin, idx) => (
            <button
              key={pin.id}
              type="button"
              className={`vent-tab-btn is-forest-tab ${activePin.id === pin.id ? 'is-active' : ''}`}
              onClick={() => selectPin(pin)}
            >
              <span className="vent-tab-num is-forest-num">0{idx + 1}</span>
              <span className="vent-tab-label">{pin.label}</span>
            </button>
          ))}
        </div>

        <div className="vent-active-copy">
          <div className="vent-active-metric is-forest-metric">{activePin.metric}</div>
          <p>{activePin.summary}</p>
        </div>
      </div>
    </div>
  );
};
