import React from 'react';
import { ArrowDown, Volume2, Radio } from 'lucide-react';

interface AstralisHeroProps {
  audioActive: boolean;
  onBeginVoyage: () => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
}

export const AstralisHero: React.FC<AstralisHeroProps> = ({
  audioActive,
  onBeginVoyage,
  onToggleAudio,
  onTriggerPulse,
}) => {
  return (
    <section id="zone-karman" className="hero-section is-space-hero">
      <div className="surface-horizon is-space-horizon" aria-hidden="true">
        <div className="surface-horizon-line" />
        <div className="surface-horizon-glow" />
      </div>

      <div className="hero-inner">
        <div className="hero-coordinates is-space-coord">
          <span>RA 23h 06m 29s · DEC -05° 02&apos; 28&quot;</span>
          <span className="dot-sep">·</span>
          <span>KÁRMÁN LINE → DEEP FIELD</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-title-small">ASTRALIS</span>
          <span className="hero-title-main">The Exoplanet Observatory</span>
        </h1>

        <p className="hero-lead">
          Cross the luminous atmospheric limb at one hundred kilometers altitude. Journey past
          vacuum-hardened extremophiles and cryo-volcanic ocean moons into red-dwarf habitable
          zones forty light-years away.
        </p>

        <div className="hero-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-space-cta" onClick={onBeginVoyage}>
            <span>Launch Outward Transit</span>
            <ArrowDown size={15} />
          </button>

          <button
            type="button"
            className={`cta-secondary ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            <Volume2 size={15} />
            <span>{audioActive ? 'Observatory Audio Active' : 'Enable Deep-Space Audio'}</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerPulse}>
            <Radio size={14} />
            <span>Radio Ping</span>
          </button>
        </div>

        <div className="hero-metrics-bar">
          <div className="hero-metric">
            <span className="hero-metric-val">100 km</span>
            <span className="hero-metric-lbl">Kármán Threshold</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">5,700+</span>
            <span className="hero-metric-lbl">Confirmed Worlds</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">2.73 K</span>
            <span className="hero-metric-lbl">Cosmic Floor</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">40.7 ly</span>
            <span className="hero-metric-lbl">TRAPPIST-1 Belt</span>
          </div>
        </div>
      </div>

      <div className="scroll-plumb" aria-hidden="true">
        <span className="scroll-plumb-text">SCROLL OR CLICK SPACE TO PING</span>
        <div className="scroll-plumb-line is-space-plumb" />
      </div>
    </section>
  );
};
