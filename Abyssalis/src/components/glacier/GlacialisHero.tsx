import React from 'react';
import { ArrowDown, Volume2, Radio } from 'lucide-react';

interface GlacialisHeroProps {
  audioActive: boolean;
  onBeginDescent: () => void;
  onToggleAudio: () => void;
  onTriggerPulse: () => void;
}

export const GlacialisHero: React.FC<GlacialisHeroProps> = ({
  audioActive,
  onBeginDescent,
  onToggleAudio,
  onTriggerPulse,
}) => {
  return (
    <section id="zone-polar-surface" className="hero-section is-glacier-hero">
      <div className="surface-horizon is-glacier-horizon" aria-hidden="true">
        <div className="surface-horizon-line" />
        <div className="surface-horizon-glow" />
      </div>

      <div className="hero-inner">
        <div className="hero-coordinates is-glacier-coord">
          <span>78°27&apos;50&quot;S · 106°50&apos;15&quot;E</span>
          <span className="dot-sep">·</span>
          <span>EAST ANTARCTIC PLATEAU · LAKE VOSTOK</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-title-small">GLACIALIS</span>
          <span className="hero-title-main">The Polar &amp; Sub-Glacial Abyss</span>
        </h1>

        <p className="hero-lead">
          Stand beneath shimmering Antarctic auroras on four kilometers of compacted ancient snow.
          Descend past deep-diving penguins, translucent antifreeze icefish, and 800,000-year
          atmospheric bubbles into Lake Vostok’s sealed subglacial sea.
        </p>

        <div className="hero-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-glacier-cta" onClick={onBeginDescent}>
            <span>Bore Into the Ice Sheet</span>
            <ArrowDown size={15} />
          </button>

          <button
            type="button"
            className={`cta-secondary ${audioActive ? 'is-active' : ''}`}
            onClick={onToggleAudio}
          >
            <Volume2 size={15} />
            <span>{audioActive ? 'Cryo-Audio Active' : 'Enable Glacial Audio'}</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerPulse}>
            <Radio size={14} />
            <span>Ice Echo</span>
          </button>
        </div>

        <div className="hero-metrics-bar">
          <div className="hero-metric">
            <span className="hero-metric-val">4,000 m</span>
            <span className="hero-metric-lbl">Ice Overburden</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">-55 °C</span>
            <span className="hero-metric-lbl">Plateau Mean</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">800 kyr</span>
            <span className="hero-metric-lbl">Air-Bubble Archive</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">15 Myr</span>
            <span className="hero-metric-lbl">Lake Vostok Seal</span>
          </div>
        </div>
      </div>

      <div className="scroll-plumb" aria-hidden="true">
        <span className="scroll-plumb-text">SCROLL OR CLICK ICE TO PING</span>
        <div className="scroll-plumb-line is-glacier-plumb" />
      </div>
    </section>
  );
};
