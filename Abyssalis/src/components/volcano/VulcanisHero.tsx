import React from 'react';
import { ArrowDown, Volume2, Radio } from 'lucide-react';

interface VulcanisHeroProps {
  audioActive: boolean;
  onBeginDescent: () => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
}

export const VulcanisHero: React.FC<VulcanisHeroProps> = ({
  audioActive,
  onBeginDescent,
  onToggleAudio,
  onTriggerPulse,
}) => {
  return (
    <section id="zone-ash-plume" className="hero-section is-volcano-hero">
      <div className="surface-horizon is-volcano-horizon" aria-hidden="true">
        <div className="surface-horizon-line" />
        <div className="surface-horizon-glow" />
      </div>

      <div className="hero-inner">
        <div className="hero-coordinates is-volcano-coord">
          <span>19°24&apos;24&quot;N · 155°17&apos;00&quot;W</span>
          <span className="dot-sep">·</span>
          <span>CALDERA SUMMIT → MAGMA CHAMBER</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-title-small">VULCANIS</span>
          <span className="hero-title-main">The Volcanic &amp; Tectonic Descent</span>
        </h1>

        <p className="hero-lead">
          Descend from an electrified ash column three kilometers above sea level through basalt
          lava tubes, iron-armored hydrothermal snails, and supercritical fissures down to a
          1,200 °C silicate magma chamber twelve kilometers deep.
        </p>

        <div className="hero-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-volcano-cta" onClick={onBeginDescent}>
            <span>Descend Into the Caldera</span>
            <ArrowDown size={15} />
          </button>

          <button
            type="button"
            className={`cta-secondary ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            <Volume2 size={15} />
            <span>{audioActive ? 'Geophone Active' : 'Enable Seismic Audio'}</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerPulse}>
            <Radio size={14} />
            <span>Seismic Pulse</span>
          </button>
        </div>

        <div className="hero-metrics-bar">
          <div className="hero-metric">
            <span className="hero-metric-val">1,230 °C</span>
            <span className="hero-metric-lbl">Chamber Melt</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">15.2 km</span>
            <span className="hero-metric-lbl">Vertical Span</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">324 MPa</span>
            <span className="hero-metric-lbl">Basal Pressure</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">113 °C</span>
            <span className="hero-metric-lbl">Extremophile Limit</span>
          </div>
        </div>
      </div>

      <div className="scroll-plumb" aria-hidden="true">
        <span className="scroll-plumb-text">SCROLL OR CLICK BASALT FOR SEISMIC WAVE</span>
        <div className="scroll-plumb-line is-volcano-plumb" />
      </div>
    </section>
  );
};
