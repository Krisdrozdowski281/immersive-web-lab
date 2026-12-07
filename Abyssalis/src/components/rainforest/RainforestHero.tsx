import React from 'react';
import { ArrowDown, Volume2, Radio } from 'lucide-react';

interface RainforestHeroProps {
  audioActive: boolean;
  onBeginDescent: () => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
}

export const RainforestHero: React.FC<RainforestHeroProps> = ({
  audioActive,
  onBeginDescent,
  onToggleAudio,
  onTriggerPulse,
}) => {
  return (
    <section id="zone-emergent" className="hero-section is-rainforest-hero">
      <div className="surface-horizon is-canopy-horizon" aria-hidden="true">
        <div className="surface-horizon-line" />
        <div className="surface-horizon-glow" />
      </div>

      <div className="hero-inner">
        <div className="hero-coordinates is-forest-coord">
          <span>00°40&apos;14&quot;S · 76°24&apos;18&quot;W</span>
          <span className="dot-sep">·</span>
          <span>YASUNÍ BIOSPHERE · AMAZON BASIN</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-title-small">SYLVANIS</span>
          <span className="hero-title-main">The Vertical Rainforest</span>
        </h1>

        <p className="hero-lead">
          Stand seventy meters above soil atop an emergent Ceiba crown. Descend through interlocking
          emerald cathedrals, misty bromeliad gardens, and shaded glass-frog thickets down to the
          glowing mycelial web beneath the forest floor.
        </p>

        <div className="hero-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-forest-cta" onClick={onBeginDescent}>
            <span>Descend Through Canopy</span>
            <ArrowDown size={15} />
          </button>

          <button
            type="button"
            className={`cta-secondary ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            <Volume2 size={15} />
            <span>{audioActive ? 'Bioacoustics Active' : 'Enable Rainforest Audio'}</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerPulse}>
            <Radio size={14} />
            <span>Canopy Call</span>
          </button>
        </div>

        <div className="hero-metrics-bar">
          <div className="hero-metric">
            <span className="hero-metric-val">70 m</span>
            <span className="hero-metric-lbl">Emergent Crown</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">98%</span>
            <span className="hero-metric-lbl">Floor Humidity</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">1.2%</span>
            <span className="hero-metric-lbl">Floor Sunlight</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">390 B</span>
            <span className="hero-metric-lbl">Amazonian Trees</span>
          </div>
        </div>
      </div>

      <div className="scroll-plumb" aria-hidden="true">
        <span className="scroll-plumb-text">SCROLL OR CLICK CANOPY TO CALL</span>
        <div className="scroll-plumb-line is-forest-plumb" />
      </div>
    </section>
  );
};
