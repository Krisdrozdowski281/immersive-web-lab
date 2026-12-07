import React, { useState } from 'react';
import { Flame, Thermometer } from 'lucide-react';
import { HYDROTHERMAL_HOTSPOTS, AnatomyHotspot } from '../data/oceanData';
import { hydrophone } from '../audio/HydrophoneEngine';
import { resolveAssetUrl } from '../worlds/types';

export const HydrothermalShowcase: React.FC = () => {
  const [activePin, setActivePin] = useState<AnatomyHotspot>(HYDROTHERMAL_HOTSPOTS[1]);
  const [thermalOverlay, setThermalOverlay] = useState(false);

  const selectPin = (pin: AnatomyHotspot) => {
    setActivePin(pin);
    hydrophone.triggerBiolumChime(585);
  };

  return (
    <div className="vent-showcase" onClick={(e) => e.stopPropagation()}>
      <div className="vent-header">
        <div>
          <span className="lab-kicker vent-kicker">
            <Flame size={12} />
            CHEMOSYNTHETIC OASIS · 4,000m ABYSSAL RIFT
          </span>
          <h3 className="lab-title">Fire Beneath Four Kilometers of Ice-Cold Sea</h3>
        </div>

        <button
          type="button"
          className={`hud-btn ${thermalOverlay ? 'is-thermal-active' : ''}`}
          onClick={() => setThermalOverlay((v) => !v)}
        >
          <Thermometer size={13} />
          <span>{thermalOverlay ? 'Thermal FLIR: ON' : 'Thermal FLIR View'}</span>
        </button>
      </div>

      <div className={`vent-stage ${thermalOverlay ? 'is-thermal' : ''}`}>
        <img
          src={resolveAssetUrl('/images/hydrothermal-vent.jpg')}
          alt="Deep-sea hydrothermal black smoker chimney surrounded by giant Riftia tube worms"
          className="vent-photo"
          decoding="async"
        />

        {/* Subtle Thermal FLIR Heat Signature Layer */}
        <div className="vent-thermal-glow" aria-hidden="true" />

        {/* Interactive Hotspot Pins */}
        {HYDROTHERMAL_HOTSPOTS.map((pin, idx) => {
          const isSelected = activePin.id === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              className={`anatomy-pin ${isSelected ? 'is-selected' : ''}`}
              style={{
                left: `${pin.x}%`,
                top: `${pin.y}%`,
                ['--pin-color' as string]: '#f59e0b',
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
          <span>AMBIENT: 1.8°C</span>
          <div className="vent-temp-bar" />
          <span>VENT THROAT: 380°C</span>
        </div>
      </div>

      <div className="vent-detail-strip">
        <div className="vent-tabs">
          {HYDROTHERMAL_HOTSPOTS.map((pin, idx) => (
            <button
              key={pin.id}
              type="button"
              className={`vent-tab-btn ${activePin.id === pin.id ? 'is-active' : ''}`}
              onClick={() => selectPin(pin)}
            >
              <span className="vent-tab-num">0{idx + 1}</span>
              <span className="vent-tab-label">{pin.label}</span>
            </button>
          ))}
        </div>

        <div className="vent-active-copy">
          <div className="vent-active-metric">{activePin.metric}</div>
          <p>{activePin.summary}</p>
        </div>
      </div>
    </div>
  );
};
