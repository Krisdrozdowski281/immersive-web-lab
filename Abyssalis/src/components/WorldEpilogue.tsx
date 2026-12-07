import React from 'react';
import { ArrowUp, Radio, Compass } from 'lucide-react';
import {
  PLANNED_CHAPTER_IV,
  WORLD_REGISTRY,
  WorldMilestone,
  WorldTab,
} from '../worlds/types';

interface WorldEpilogueProps {
  id: string;
  activeWorld: WorldTab;
  badgeLabel: string;
  monumentValue: string;
  monumentUnit: string;
  title: string;
  lead: string;
  accentHex: string;
  ascendLabel: string;
  pulseLabel: string;
  milestones: WorldMilestone[];
  specimenCount: number;
  stratumCount: number;
  onAscend: () => void;
  onTriggerPulse: () => void;
  onSwitchWorld: (world: WorldTab) => void;
}

export const WorldEpilogue: React.FC<WorldEpilogueProps> = ({
  id,
  activeWorld,
  badgeLabel,
  monumentValue,
  monumentUnit,
  title,
  lead,
  accentHex,
  ascendLabel,
  pulseLabel,
  milestones,
  specimenCount,
  stratumCount,
  onAscend,
  onTriggerPulse,
  onSwitchWorld,
}) => {
  const otherWorlds = WORLD_REGISTRY.filter((w) => w.id !== activeWorld);

  return (
    <footer id={`zone-${id}`} className="epilogue-section" style={{ ['--epilogue-accent' as string]: accentHex }}>
      <div className="seabed-contour-line is-dynamic-contour" aria-hidden="true" />

      <div className="epilogue-inner">
        <div className="epilogue-badge is-dynamic-badge">
          <Compass size={13} />
          <span>{badgeLabel}</span>
        </div>

        <div className="epilogue-depth-monument is-dynamic-monument">
          {monumentValue} <span>{monumentUnit}</span>
        </div>

        <h2 className="epilogue-title">{title}</h2>
        <p className="epilogue-lead">{lead}</p>

        <div className="epilogue-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-dynamic-cta" onClick={onAscend}>
            <ArrowUp size={15} />
            <span>{ascendLabel}</span>
          </button>

          <button type="button" className="cta-secondary" onClick={onTriggerPulse}>
            <Radio size={15} />
            <span>{pulseLabel}</span>
          </button>
        </div>

        <div className="dive-log-grid">
          {milestones.map((m) => (
            <div key={m.title} className="dive-log-card is-dynamic-card">
              <span className="dive-log-year is-dynamic-year">{m.marker}</span>
              <h4>{m.title}</h4>
              <p>{m.detail}</p>
            </div>
          ))}
        </div>

        {/* Cross-World Portal Switcher + Expanding Atlas Roadmap */}
        <div className="world-portal-footer" onClick={(e) => e.stopPropagation()}>
          <div className="world-portal-header">
            <span className="world-portal-kicker">
              IMMERSIVE WORLDS ATLAS · {stratumCount} STRATA · {specimenCount} CATALOGED SPECIMENS (EXPANDING)
            </span>
            <span className="world-portal-shortcut">PRESS KEYS 1–5 TO TRANSIT REALMS</span>
          </div>

          <div className="world-portal-grid">
            {otherWorlds.map((w) => (
              <button
                key={w.id}
                type="button"
                className="world-portal-card"
                onClick={() => onSwitchWorld(w.id)}
                style={{ ['--portal-accent' as string]: w.accentHex }}
              >
                <span className="world-portal-name">{w.name}</span>
                <strong>{w.tagline}</strong>
                <small>{w.rangeLabel}</small>
              </button>
            ))}

            <div className="world-portal-card is-planned-card">
              <span className="world-portal-name">{PLANNED_CHAPTER_IV.code}</span>
              <strong>{PLANNED_CHAPTER_IV.name} · {PLANNED_CHAPTER_IV.subtitle}</strong>
              <small>Reserved for next expansion wave</small>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
