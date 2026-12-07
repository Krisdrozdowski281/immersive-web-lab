import React from 'react';
import { PackageCheck, Check } from 'lucide-react';
import { PRODUCT_CONFIG, ProductColorway, ProductEdition } from '../data/productConfig';
import { ProductImageFrame } from './ProductImageFrame';

interface EditorialLookbookProps {
  selectedColorway: ProductColorway;
  selectedEdition: ProductEdition;
  blueprintMode: boolean;
  customOverrides: Record<string, string>;
  onSelectColorway: (cw: ProductColorway) => void;
  onOverrideImage: (slotId: string, url: string | null) => void;
  onZoomImage: (src: string, caption: string) => void;
}

export const EditorialLookbook: React.FC<EditorialLookbookProps> = ({
  selectedColorway,
  selectedEdition,
  blueprintMode,
  customOverrides,
  onSelectColorway,
  onOverrideImage,
  onZoomImage,
}) => {
  return (
    <section id="lookbook" className="editorial-section">
      <div className="store-container">
        {/* Highlight Metrics Strip */}
        <div className="metrics-strip">
          {PRODUCT_CONFIG.highlightMetrics.map((m) => (
            <div key={m.label} className="metric-block">
              <span className="metric-val">{m.value}</span>
              <span className="metric-lbl">{m.label}</span>
            </div>
          ))}
        </div>

        {/* Full-Width Lifestyle Feature */}
        <div className="lookbook-hero-card">
          <ProductImageFrame
            slot={PRODUCT_CONFIG.mediaSlots.lifestyleEditorial}
            blueprintMode={blueprintMode}
            customOverrides={customOverrides}
            onOverrideImage={onOverrideImage}
            className="lookbook-photo-frame"
            onZoom={onZoomImage}
          />
          <div className="lookbook-editorial-caption">
            <span className="editorial-kicker">ARCHITECTURAL LIVING</span>
            <h2>Designed for quiet mornings, long flights, and unhurried listening.</h2>
            <p>
              Breathable perforated lambskin ear cushions disperse heat naturally over marathon
              sessions, while magnetic attachment lets you refresh pads in seconds for a decade of
              ownership.
            </p>
          </div>
        </div>

        {/* 3-Colorway Side-by-Side Gallery + What's in the Box */}
        <div className="lookbook-bottom-grid">
          <div className="colorway-triptych-card">
            <div className="subcard-head">
              <span className="editorial-kicker">THREE ANODIZED FINISHES</span>
              <h3>Choose Your Material Signature</h3>
            </div>

            <div className="triptych-grid">
              {PRODUCT_CONFIG.colorways.map((cw) => {
                const isSelected = cw.id === selectedColorway.id;
                return (
                  <div
                    key={cw.id}
                    className={`triptych-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectColorway(cw)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectColorway(cw);
                      }
                    }}
                  >
                    <ProductImageFrame
                      slot={cw.image}
                      blueprintMode={blueprintMode}
                      customOverrides={customOverrides}
                      onOverrideImage={onOverrideImage}
                      className="triptych-img-frame"
                    />
                    <div className="triptych-meta">
                      <span
                        className="triptych-dot"
                        style={{ backgroundColor: cw.swatchHex }}
                      />
                      <strong>{cw.name}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="inthebox-card">
            <div className="subcard-head">
              <span className="editorial-kicker">
                <PackageCheck size={13} />
                INCLUDED IN THE BOX
              </span>
              <h3>{selectedEdition.name}</h3>
            </div>

            <ul className="box-checklist">
              {selectedEdition.extras.map((item) => (
                <li key={item}>
                  <span className="box-check-icon">
                    <Check size={13} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="box-packaging-note">
              Presented in a zero-plastic molded cellulose architectural case with serialized
              titanium ownership card.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
