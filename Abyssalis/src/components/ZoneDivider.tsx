import React, { useEffect, useRef, useState } from 'react';
import { OceanZone } from '../data/oceanData';

interface ZoneDividerProps {
  zone: OceanZone;
  index: number;
}

export const ZoneDivider: React.FC<ZoneDividerProps> = ({ zone, index }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      id={`zone-${zone.id}`}
      className={`zone-divider ${visible ? 'is-visible' : ''}`}
      style={{ ['--zone-accent' as string]: zone.accentHex }}
    >
      <div className="zone-horizon-rule">
        <span className="zone-horizon-depth">
          — {zone.minDepth.toLocaleString()} METERS
        </span>
        <div className="zone-horizon-line" />
        <span className="zone-horizon-code">LAYER 0{index + 1}</span>
      </div>

      <div className="zone-header-grid">
        <div className="zone-header-left">
          <div className="zone-greek">{zone.greekRoot}</div>
          <h2 className="zone-name">{zone.name}</h2>
          <div className="zone-subtitle">{zone.subtitle}</div>
        </div>

        <div className="zone-header-right">
          <p className="zone-description">{zone.description}</p>
          <div className="zone-fact">
            <span className="zone-fact-dot" />
            <span>{zone.keyFact}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
