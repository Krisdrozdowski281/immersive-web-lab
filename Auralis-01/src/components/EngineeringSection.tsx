import React, { useState } from 'react';
import { AudioLines, Sliders } from 'lucide-react';
import { PRODUCT_CONFIG, AcousticProfile } from '../data/productConfig';
import { ProductImageFrame } from './ProductImageFrame';

interface EngineeringSectionProps {
  blueprintMode: boolean;
  customOverrides: Record<string, string>;
  onOverrideImage: (slotId: string, url: string | null) => void;
  onZoomImage: (src: string, caption: string) => void;
}

const FREQ_LABELS = [
  '20Hz',
  '45Hz',
  '90Hz',
  '180Hz',
  '360Hz',
  '750Hz',
  '1.5k',
  '3k',
  '6k',
  '10k',
  '14k',
  '20kHz',
];

function buildSmoothCurve(values: number[]): { path: string; area: string; points: [number, number][] } {
  const width = 640;
  const height = 190;
  const padX = 28;
  const midY = 96;
  const scaleY = 14; // pixels per dB

  const pts: [number, number][] = values.map((db, i) => {
    const x = padX + (i / (values.length - 1)) * (width - padX * 2);
    const y = midY - db * scaleY;
    return [x, y];
  });

  // Smooth Catmull-Rom-like quadratic Bézier spline
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx.toFixed(1)} ${y0.toFixed(1)}, ${cx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }

  const area = `${d} L ${pts[pts.length - 1][0].toFixed(1)} ${height - 16} L ${pts[0][0].toFixed(1)} ${height - 16} Z`;
  return { path: d, area, points: pts };
}

export const EngineeringSection: React.FC<EngineeringSectionProps> = ({
  blueprintMode,
  customOverrides,
  onOverrideImage,
  onZoomImage,
}) => {
  const [activeProfile, setActiveProfile] = useState<AcousticProfile>(
    PRODUCT_CONFIG.acousticProfiles[0]
  );

  const { path, area, points } = buildSmoothCurve(activeProfile.curveDb);

  return (
    <section id="engineering" className="dark-engineering-band">
      <div className="store-container">
        {/* Part 1: Precision Macro Craftsmanship */}
        <div className="dark-section-head">
          <span className="dark-kicker">INDUSTRIAL ARCHITECTURE</span>
          <h2 className="dark-heading">
            Machined like a timepiece.
            <br />
            <em>Tuned like a studio monitor.</em>
          </h2>
          <p className="dark-lead">
            Every external surface is milled from solid aerospace alloy—no painted plastics, no
            glue-sealed batteries, and a diamond-knurled crown engineered for 100,000 tactile turns.
          </p>
        </div>

        <div className="macro-feature-wrap">
          <ProductImageFrame
            slot={PRODUCT_CONFIG.mediaSlots.macroCraft}
            blueprintMode={blueprintMode}
            customOverrides={customOverrides}
            onOverrideImage={onOverrideImage}
            className="macro-photo-frame"
            onZoom={onZoomImage}
          />
        </div>

        {/* 4-Column Engineering Callout Grid */}
        <div className="craft-grid">
          {PRODUCT_CONFIG.craftCallouts.map((item) => (
            <article key={item.id} className="craft-card">
              <div className="craft-card-top">
                <span className="craft-index">{item.index}</span>
                <span className="craft-metric">{item.metric}</span>
              </div>
              <h3 className="craft-title">{item.title}</h3>
              <p className="craft-desc">{item.description}</p>
            </article>
          ))}
        </div>

        {/* Part 2: Interactive Acoustic Profile & Frequency Response Visualizer */}
        <div id="acoustics" className="acoustics-panel">
          <div className="acoustics-header">
            <div>
              <span className="dark-kicker">
                <AudioLines size={13} />
                INTERACTIVE ACOUSTIC ARCHITECTURE
              </span>
              <h3 className="acoustics-title">Four Reference Voicings, Zero Distortion</h3>
            </div>
            <div className="anc-pill">
              <Sliders size={13} />
              <span>ANC: {activeProfile.ancDb}</span>
            </div>
          </div>

          <div className="profile-tabs" role="tablist" aria-label="Sound profiles">
            {PRODUCT_CONFIG.acousticProfiles.map((prof) => (
              <button
                key={prof.id}
                type="button"
                role="tab"
                aria-selected={prof.id === activeProfile.id}
                className={`profile-tab ${prof.id === activeProfile.id ? 'is-active' : ''}`}
                onClick={() => setActiveProfile(prof)}
              >
                {prof.name}
              </button>
            ))}
          </div>

          <div className="acoustics-grid">
            <div className="acoustics-copy">
              <div className="acoustics-tagline">{activeProfile.tagline}</div>
              <p>{activeProfile.description}</p>
              <div className="acoustics-meta-row">
                <div>
                  <span className="ac-meta-lbl">TRANSDUCER</span>
                  <span className="ac-meta-val">45mm Pure Beryllium</span>
                </div>
                <div>
                  <span className="ac-meta-lbl">WIRED RESOLUTION</span>
                  <span className="ac-meta-val">24-bit / 192 kHz</span>
                </div>
              </div>
            </div>

            <div className="freq-graph-shell">
              <div className="freq-graph-top">
                <span>MEASURED FREQUENCY RESPONSE (20 Hz — 20 kHz)</span>
                <span>0 dB TARGET REF</span>
              </div>

              <svg
                viewBox="0 0 640 205"
                className="freq-svg"
                role="img"
                aria-label={`${activeProfile.name} frequency response curve`}
              >
                <defs>
                  <linearGradient id="champagneFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d4b384" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#d4b384" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal dB gridlines (+6, +3, 0, -3, -6 dB) */}
                {[-6, -3, 0, 3, 6].map((db) => {
                  const y = 96 - db * 14;
                  return (
                    <g key={db}>
                      <line
                        x1="28"
                        y1={y}
                        x2="612"
                        y2={y}
                        stroke={
                          db === 0
                            ? 'rgba(212, 179, 132, 0.35)'
                            : 'rgba(255, 255, 255, 0.08)'
                        }
                        strokeDasharray={db === 0 ? '4 4' : undefined}
                      />
                      <text
                        x="22"
                        y={y + 3}
                        textAnchor="end"
                        fill="rgba(255, 255, 255, 0.42)"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {db > 0 ? `+${db}` : db}
                      </text>
                    </g>
                  );
                })}

                {/* Curve area & smooth animated stroke */}
                <path d={area} fill="url(#champagneFill)" className="freq-curve-anim" />
                <path
                  d={path}
                  fill="none"
                  stroke="#dfc095"
                  strokeWidth="2.4"
                  className="freq-curve-anim"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(223, 192, 149, 0.45))' }}
                />

                {/* Measurement nodes & frequency axis labels */}
                {points.map(([x, y], idx) => (
                  <g key={FREQ_LABELS[idx]}>
                    <circle cx={x} cy={y} r="3" fill="#0d0d10" stroke="#dfc095" strokeWidth="1.5" />
                    <text
                      x={x}
                      y="198"
                      textAnchor="middle"
                      fill="rgba(255, 255, 255, 0.45)"
                      fontSize="8.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {FREQ_LABELS[idx]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
