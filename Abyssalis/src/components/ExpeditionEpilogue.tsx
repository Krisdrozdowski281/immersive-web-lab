import React from 'react';
import { ArrowUp, Anchor, Radio, Trees } from 'lucide-react';

interface ExpeditionEpilogueProps {
  onAscend: () => void;
  onTriggerSonar: () => void;
  onSwitchToRainforest?: () => void;
}

const HISTORIC_DIVES = [
  {
    year: '1960',
    vessel: 'Bathyscaphe Trieste',
    crew: 'Jacques Piccard & Don Walsh',
    depth: '10,916 m',
    note: 'First crewed descent. Outer acrylic viewport cracked at 9,000m; stayed on the silt floor for 20 minutes.',
  },
  {
    year: '2012',
    vessel: 'Deepsea Challenger',
    crew: 'James Cameron',
    depth: '10,908 m',
    note: 'First solo descent in a vertical syntactic-foam torpedo submersible; filmed high-definition 3D footage of amphipods.',
  },
  {
    year: '2019',
    vessel: 'DSV Limiting Factor',
    crew: 'Victor Vescovo',
    depth: '10,928 m',
    note: 'First full-ocean-depth titanium submersible rated for repeated commercial dives across all Five Deeps.',
  },
];

export const ExpeditionEpilogue: React.FC<ExpeditionEpilogueProps> = ({
  onAscend,
  onTriggerSonar,
  onSwitchToRainforest,
}) => {
  return (
    <section id="zone-challenger-deep" className="epilogue-section">
      <div className="seabed-contour-line" aria-hidden="true" />

      <div className="epilogue-inner">
        <div className="epilogue-badge">
          <Anchor size={13} />
          <span>SEABED CONTACT · CHALLENGER DEEP</span>
        </div>

        <div className="epilogue-depth-monument">
          10,935<span>m</span>
        </div>

        <h2 className="epilogue-title">
          Silence at the Edge of Earth&apos;s Crust
        </h2>

        <p className="epilogue-copy">
          Above you rests nearly eleven vertical kilometers of seawater—over a thousand atmospheres
          of pressure, eternal midnight, and temperatures hovering near two degrees Celsius. Yet
          even here, pale translucent snailfish, giant single-celled xenophyophores, and
          piezophilic amphipods drift unhurriedly over diatom ooze.
        </p>

        <div className="historic-dives-grid">
          {HISTORIC_DIVES.map((d) => (
            <div key={d.year} className="dive-log-card">
              <div className="dive-log-top">
                <span className="dive-log-year">{d.year}</span>
                <span className="dive-log-depth">{d.depth}</span>
              </div>
              <h3 className="dive-log-vessel">{d.vessel}</h3>
              <div className="dive-log-crew">{d.crew}</div>
              <p className="dive-log-note">{d.note}</p>
            </div>
          ))}
        </div>

        <div className="epilogue-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="cta-primary" onClick={onAscend}>
            <ArrowUp size={15} />
            <span>Blow Ballast · Ascend to Surface</span>
          </button>

          {onSwitchToRainforest && (
            <button type="button" className="cta-secondary" onClick={onSwitchToRainforest}>
              <Trees size={15} />
              <span>Enter Rainforest World · SYLVANIS</span>
            </button>
          )}

          <button type="button" className="cta-ghost" onClick={onTriggerSonar}>
            <Radio size={15} />
            <span>Ping Trench Floor</span>
          </button>
        </div>

        <footer className="epilogue-footer">
          <span>ABYSSALIS // INTERACTIVE OCEANOGRAPHIC MONOGRAPH</span>
          <span>11°22&apos;24&quot;N 142°35&apos;30&quot;E · HADAL ARCHIVE</span>
        </footer>
      </div>
    </section>
  );
};
