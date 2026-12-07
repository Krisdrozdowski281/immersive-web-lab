import React from 'react';
import { ArrowDown, Volume2, Radio } from 'lucide-react';

interface AbyssalHeroProps {
  audioActive: boolean;
  onBeginDescent: () => void;
  onToggleAudio: () => void;
  onTriggerSonar: () => void;
}

export const AbyssalHero: React.FC<AbyssalHeroProps> = ({
  audioActive,
  onBeginDescent,
  onToggleAudio,
  onTriggerSonar,
}) => {
  return (
    <section id="zone-epipelagic" className="hero-section">
      {/* Shimmering Surface Air-Sea Interface Horizon */}
      <div className="surface-horizon" aria-hidden="true">
        <div className="surface-horizon-line" />
        <div className="surface-horizon-glow" />
      </div>

      <div className="hero-inner">
        <div className="hero-coordinates">
          <span>11°22&apos;24&quot;N · 142°35&apos;30&quot;E</span>
          <span className="dot-sep">·</span>
          <span>WESTERN PACIFIC · MARIANA TRENCH</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-title-small">ABYSSALIS</span>
          <span className="hero-title-main">The Vertical Sea</span>
        </h1>

        <p className="hero-lead">
          Earth is an ocean world whose greatest frontier extends straight downward. Descend
          10,935 meters from sunlit epipelagic currents to the crushing silence of the Challenger
          Deep—where living light replaces the sun.
        </p>

        <div className="hero-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary" onClick={onBeginDescent}>
            <span>Begin Descent</span>
            <ArrowDown size={15} />
          </button>

          <button
            type="button"
            className={`cta-secondary ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            <Volume2 size={15} />
            <span>{audioActive ? 'Hydrophone Active' : 'Enable Hydrophone Audio'}</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerSonar}>
            <Radio size={14} />
            <span>Emit Sonar Ping</span>
          </button>
        </div>

        <div className="hero-metrics-bar">
          <div className="hero-metric">
            <span className="hero-metric-val">10,935 m</span>
            <span className="hero-metric-lbl">Maximum Depth</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">1,086 ATM</span>
            <span className="hero-metric-lbl">Hadal Pressure</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">76%</span>
            <span className="hero-metric-lbl">Bioluminescent Life</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">&lt; 25%</span>
            <span className="hero-metric-lbl">Seabed High-Res Mapped</span>
          </div>
        </div>
      </div>

      <div className="scroll-plumb" aria-hidden="true">
        <span className="scroll-plumb-text">SCROLL OR CLICK OCEAN TO PING</span>
        <div className="scroll-plumb-line" />
      </div>
    </section>
  );
};
