import React, { useMemo, useState } from 'react';
import {
  Star,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import {
  PRODUCT_CONFIG,
  ProductColorway,
  ProductEdition,
  ProductImageSlot,
} from '../data/productConfig';
import { ProductImageFrame } from './ProductImageFrame';

interface ProductHeroBuyBoxProps {
  selectedColorway: ProductColorway;
  selectedEdition: ProductEdition;
  engravingText: string;
  blueprintMode: boolean;
  customOverrides: Record<string, string>;
  onSelectColorway: (cw: ProductColorway) => void;
  onSelectEdition: (ed: ProductEdition) => void;
  onChangeEngraving: (text: string) => void;
  onOverrideImage: (slotId: string, url: string | null) => void;
  onAddToBag: () => void;
  onZoomImage: (src: string, caption: string) => void;
}

export const ProductHeroBuyBox: React.FC<ProductHeroBuyBoxProps> = ({
  selectedColorway,
  selectedEdition,
  engravingText,
  blueprintMode,
  customOverrides,
  onSelectColorway,
  onSelectEdition,
  onChangeEngraving,
  onOverrideImage,
  onAddToBag,
  onZoomImage,
}) => {
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [showEngraving, setShowEngraving] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const gallerySlots: ProductImageSlot[] = useMemo(
    () => [
      selectedColorway.image,
      PRODUCT_CONFIG.mediaSlots.macroCraft,
      PRODUCT_CONFIG.mediaSlots.lifestyleEditorial,
    ],
    [selectedColorway]
  );

  const currentSlot = gallerySlots[activeGalleryIndex] || gallerySlots[0];

  const handleColorwayClick = (cw: ProductColorway) => {
    onSelectColorway(cw);
    setActiveGalleryIndex(0);
  };

  const handleAdd = () => {
    onAddToBag();
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="overview" className="hero-product-section">
      <div className="store-container hero-product-grid">
        {/* LEFT: Studio Product Gallery Stage */}
        <div className="gallery-column">
          <div className="gallery-main-stage">
            <ProductImageFrame
              slot={currentSlot}
              blueprintMode={blueprintMode}
              customOverrides={customOverrides}
              onOverrideImage={onOverrideImage}
              className={`gallery-stage-frame ${activeGalleryIndex === 0 ? 'is-studio-square' : 'is-wide-fit'}`}
              onZoom={onZoomImage}
              priority
            />

            <div className="gallery-caption-bar">
              <span>{currentSlot.caption || currentSlot.slotLabel}</span>
              <span className="gallery-index">
                0{activeGalleryIndex + 1} / 0{gallerySlots.length}
              </span>
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="gallery-thumbs" role="tablist" aria-label="Product angles">
            {gallerySlots.map((slot, idx) => {
              const src = customOverrides[slot.id] || slot.src;
              const isSelected = idx === activeGalleryIndex;
              return (
                <button
                  key={slot.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`gallery-thumb ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setActiveGalleryIndex(idx)}
                >
                  <img src={src} alt={slot.slotLabel} />
                  <span className="gallery-thumb-label">
                    {idx === 0 ? selectedColorway.name : idx === 1 ? 'Macro Craft' : 'In Space'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Flagship Conversion Buy Box */}
        <div className="buybox-column">
          <div className="buybox-header">
            <div className="buybox-kicker-row">
              <span className="buybox-category">{PRODUCT_CONFIG.category}</span>
              <a href="#reviews" className="buybox-rating">
                <Star size={13} fill="currentColor" />
                <strong>{PRODUCT_CONFIG.ratingAverage}</strong>
                <span>({PRODUCT_CONFIG.reviewCount})</span>
              </a>
            </div>

            <h1 className="buybox-title">{PRODUCT_CONFIG.modelName}</h1>
            <p className="buybox-tagline">{PRODUCT_CONFIG.tagline}</p>

            <div className="buybox-price-row">
              <span className="buybox-price">
                {PRODUCT_CONFIG.currency}
                {selectedEdition.price}
              </span>
              {selectedEdition.compareAtPrice && (
                <span className="buybox-compare">
                  {PRODUCT_CONFIG.currency}
                  {selectedEdition.compareAtPrice}
                </span>
              )}
              <span className="buybox-installment">
                or {PRODUCT_CONFIG.currency}
                {Math.round(selectedEdition.price / 12)}/mo at 0% APR
              </span>
            </div>

            <p className="buybox-desc">{PRODUCT_CONFIG.shortDescription}</p>
          </div>

          {/* 1. Finish / Colorway Selector */}
          <div className="config-group">
            <div className="config-label-row">
              <span className="config-label">
                Finish — <strong>{selectedColorway.name}</strong>
              </span>
              <span className="config-stock-status">
                <i />
                {selectedColorway.leadTime}
              </span>
            </div>

            <div className="swatch-row">
              {PRODUCT_CONFIG.colorways.map((cw) => {
                const active = cw.id === selectedColorway.id;
                return (
                  <button
                    key={cw.id}
                    type="button"
                    className={`swatch-btn ${active ? 'is-selected' : ''}`}
                    onClick={() => handleColorwayClick(cw)}
                    aria-label={`Select ${cw.name} finish`}
                  >
                    <span
                      className="swatch-circle"
                      style={{
                        background: `linear-gradient(135deg, ${cw.swatchHex} 0%, ${cw.swatchRimHex} 100%)`,
                      }}
                    />
                    <span className="swatch-name">{cw.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="config-subnote">{selectedColorway.finishNote}</div>
          </div>

          {/* 2. Edition Selector */}
          <div className="config-group">
            <div className="config-label-row">
              <span className="config-label">Configuration</span>
            </div>
            <div className="edition-stack">
              {PRODUCT_CONFIG.editions.map((ed) => {
                const active = ed.id === selectedEdition.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    className={`edition-card ${active ? 'is-selected' : ''}`}
                    onClick={() => onSelectEdition(ed)}
                  >
                    <div className="edition-card-top">
                      <span className="edition-name">
                        {ed.name}
                        {ed.badge && <em className="edition-badge">{ed.badge}</em>}
                      </span>
                      <span className="edition-price">
                        {PRODUCT_CONFIG.currency}
                        {ed.price}
                      </span>
                    </div>
                    <span className="edition-subtitle">{ed.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Complimentary Laser Engraving Studio */}
          <div className="config-group engraving-group">
            <button
              type="button"
              className="engraving-toggle"
              onClick={() => setShowEngraving((v) => !v)}
            >
              <span className="engraving-toggle-left">
                <Sparkles size={14} />
                <span>Add Complimentary Laser Engraving</span>
              </span>
              <span className="engraving-free-tag">
                {engravingText.trim() ? `“${engravingText.trim()}”` : 'FREE'}
              </span>
            </button>

            {showEngraving && (
              <div className="engraving-studio">
                <input
                  type="text"
                  maxLength={PRODUCT_CONFIG.engravingMaxLength}
                  value={engravingText}
                  onChange={(e) => onChangeEngraving(e.target.value)}
                  placeholder="Initials or monogram (max 14 chars)"
                  className="engraving-input"
                  aria-label="Custom laser engraving text"
                />
                <div
                  className="engraving-plate-preview"
                  style={{
                    background: `linear-gradient(125deg, ${selectedColorway.swatchHex}, ${selectedColorway.swatchRimHex})`,
                    color:
                      selectedColorway.id === 'obsidian-black'
                        ? 'rgba(255,255,255,0.72)'
                        : 'rgba(18,18,22,0.72)',
                  }}
                >
                  <span className="engraving-plate-label">YOKE ENGRAVING PREVIEW</span>
                  <span className="engraving-plate-text">
                    {engravingText.trim() ? engravingText.toUpperCase() : 'AURALIS · 01'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 4. Primary Add to Bag CTA */}
          <div className="buybox-cta-block">
            <button
              type="button"
              className={`add-to-bag-btn ${justAdded ? 'is-added' : ''}`}
              onClick={handleAdd}
            >
              {justAdded ? (
                <>
                  <Check size={17} />
                  <span>Added to Your Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={17} />
                  <span>
                    Add to Bag — {PRODUCT_CONFIG.currency}
                    {selectedEdition.price}
                  </span>
                </>
              )}
            </button>

            <div className="trust-strip">
              <div className="trust-item">
                <Truck size={15} />
                <span>Free Express Delivery</span>
              </div>
              <div className="trust-item">
                <RotateCcw size={15} />
                <span>30-Day Home Audition</span>
              </div>
              <div className="trust-item">
                <ShieldCheck size={15} />
                <span>2-Year Global Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
