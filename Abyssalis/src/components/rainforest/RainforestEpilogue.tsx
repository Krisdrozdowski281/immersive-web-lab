import React from 'react';
import { ArrowUp, Trees, Waves, Radio } from 'lucide-react';

interface RainforestEpilogueProps {
  onAscend: () => void;
  onTriggerPulse: () => void;
  onSwitchToOcean: () => void;
}

const BIOSPHERE_PILLARS = [
  {
    tag: 'HYDROLOGY',
    stat: '20 Billion Tons',
    title: 'Atmospheric Flying Rivers',
    note: 'Every day, the Amazon pumps more freshwater vapor into the sky than the Amazon River itself discharges into the Atlantic Ocean.',
  },
  {
    tag: 'BIODIVERSITY',
    stat: '1 in 10 Species',
    title: 'Single-Hectare Universe',
    note: 'A single square kilometer of Yasuní rainforest holds more tree, insect, and amphibian species than all of North America combined.',
  },
  {
    tag: 'CARBON VAULT',
    stat: '~120 Billion Tons',
    title: 'Living Carbon Architecture',
    note: 'Locked within ancient hardwood trunks, epiphytic carpets, and subterranean fungal filaments stabilizing Earth’s equatorial climate.',
  },
];

export const RainforestEpilogue: React.FC<RainforestEpilogueProps> = ({
  onAscend,
  onTriggerPulse,
  onSwitchToOcean,
}) => {
  return (
    <section id="zone-forest-floor-end" className="epilogue-section">
      <div className="seabed-contour-line is-forest-contour" aria-hidden="true" />

      <div className="epilogue-inner">
        <div className="epilogue-badge is-forest-badge">
          <Trees size={13} />
          <span>GROUND CONTACT · MYCELIAL RHIZOSPHERE</span>
        </div>

        <div className="epilogue-depth-monument is-forest-monument">
          0.0<span>m</span>
        </div>

        <h2 className="epilogue-title">
          Where Fallen Leaves Become Tomorrow&apos;s Canopy
        </h2>

        <p className="epilogue-copy">
          Seventy vertical meters of living chlorophyll now tower overhead, filtering equatorial
          fire into cool emerald twilight. Beneath your boots, fungal threads weave thousands of
          individual trees into a single cooperative superorganism.
        </p>

        <div className="historic-dives-grid">
          {BIOSPHERE_PILLARS.map((item) => (
            <div key={item.title} className="dive-log-card is-forest-card">
              <div className="dive-log-top">
                <span className="dive-log-year is-forest-year">{item.tag}</span>
                <span className="dive-log-depth">{item.stat}</span>
              </div>
              <h3 className="dive-log-vessel">{item.title}</h3>
              <p className="dive-log-note">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="epilogue-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary is-forest-cta" onClick={onAscend}>
            <ArrowUp size={15} />
            <span>Ascend to Emergent Crown (70m)</span>
          </button>

          <button type="button" className="cta-secondary" onClick={onSwitchToOcean}>
            <Waves size={15} />
            <span>Enter Ocean World · ABYSSALIS</span>
          </button>

          <button type="button" className="cta-ghost" onClick={onTriggerPulse}>
            <Radio size={14} />
            <span>Canopy Call</span>
          </button>
        </div>

        <footer className="epilogue-footer">
          <span>SYLVANIS // VERTICAL RAINFOREST MONOGRAPH</span>
          <span>00°40&apos;14&quot;S 76°24&apos;18&quot;W · AMAZON BASIN ARCHIVE</span>
        </footer>
      </div>
    </section>
  );
};
