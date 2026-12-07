import React, { useEffect, useRef, useState } from 'react';
import { OceanZone } from '../data/oceanData';
import { ForestStratum } from '../data/rainforestData';

interface ZoneDividerProps {
  zone?: OceanZone;
  stratum?: ForestStratum;
  index: number;
}

export const ZoneDivider: React.FC<ZoneDividerProps> = ({ zone, stratum, index }) => {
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

  const id = stratum ? stratum.id : zone!.id;
  const accentHex = stratum ? stratum.accentHex : zone!.accentHex;
  const horizonLabel = stratum
    ? `— ${stratum.topAltitudeM > 0 ? `${stratum.topAltitudeM} METERS ALTITUDE` : '0 METERS · SUBTERRANEAN'}`
    : `— ${zone!.minDepth.toLocaleString()} METERS`;
  const codeLabel = stratum ? `STRATUM 0${index + 1}` : `LAYER 0${index + 1}`;
  const rootLabel = stratum ? stratum.latinRoot : zone!.greekRoot;
  const name = stratum ? stratum.name : zone!.name;
  const subtitle = stratum ? stratum.subtitle : zone!.subtitle;
  const description = stratum ? stratum.description : zone!.description;
  const keyFact = stratum ? stratum.keyFact : zone!.keyFact;

  return (
    <div
      ref={ref}
      id={`zone-${id}`}
      className={`zone-divider ${visible ? 'is-visible' : ''}`}
      style={{ ['--zone-accent' as string]: accentHex }}
    >
      <div className="zone-horizon-rule">
        <span className="zone-horizon-depth">{horizonLabel}</span>
        <div className="zone-horizon-line" />
        <span className="zone-horizon-code">{codeLabel}</span>
      </div>

      <div className="zone-header-grid">
        <div className="zone-header-left">
          <div className="zone-greek">{rootLabel}</div>
          <h2 className="zone-name">{name}</h2>
          <div className="zone-subtitle">{subtitle}</div>
        </div>

        <div className="zone-header-right">
          <p className="zone-description">{description}</p>
          <div className="zone-fact">
            <span className="zone-fact-dot" />
            <span>{keyFact}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
