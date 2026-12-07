import React from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { PRODUCT_CONFIG, ProductColorway, ProductEdition } from '../data/productConfig';

interface StickyBuyBarProps {
  visible: boolean;
  selectedColorway: ProductColorway;
  selectedEdition: ProductEdition;
  customOverrides: Record<string, string>;
  onAddToBag: () => void;
}

export const StickyBuyBar: React.FC<StickyBuyBarProps> = ({
  visible,
  selectedColorway,
  selectedEdition,
  customOverrides,
  onAddToBag,
}) => {
  const thumbSrc =
    customOverrides[selectedColorway.image.id] || selectedColorway.image.src;

  return (
    <div className={`sticky-buy-bar ${visible ? 'is-visible' : ''}`}>
      <div className="sticky-buy-inner">
        <div className="sticky-product-summary">
          <img src={thumbSrc} alt={selectedColorway.name} />
          <div>
            <strong>{PRODUCT_CONFIG.modelName}</strong>
            <span>
              {selectedColorway.name} · {selectedEdition.name}
            </span>
          </div>
        </div>

        <div className="sticky-buy-actions">
          <span className="sticky-price">
            {PRODUCT_CONFIG.currency}
            {selectedEdition.price}
          </span>
          <button type="button" className="sticky-cta-btn" onClick={onAddToBag}>
            <ShoppingBag size={14} />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ImageLightboxProps {
  image: { src: string; caption: string } | null;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ image, onClose }) => {
  if (!image) return null;

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged product image"
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label="Close zoom viewer"
      >
        <X size={22} />
      </button>

      <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
        <img src={image.src} alt={image.caption} />
        <figcaption>{image.caption}</figcaption>
      </figure>
    </div>
  );
};
