import React, { useRef } from 'react';
import { ImagePlus, Maximize2, RotateCcw } from 'lucide-react';
import { ProductImageSlot } from '../data/productConfig';

interface ProductImageFrameProps {
  slot: ProductImageSlot;
  blueprintMode: boolean;
  customOverrides: Record<string, string>;
  onOverrideImage: (slotId: string, objectUrl: string | null) => void;
  className?: string;
  imgClassName?: string;
  onZoom?: (src: string, caption: string) => void;
  priority?: boolean;
}

export const ProductImageFrame: React.FC<ProductImageFrameProps> = ({
  slot,
  blueprintMode,
  customOverrides,
  onOverrideImage,
  className = '',
  imgClassName = '',
  onZoom,
  priority = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const effectiveSrc = customOverrides[slot.id] || slot.src;
  const isCustom = Boolean(customOverrides[slot.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onOverrideImage(slot.id, url);
    e.target.value = '';
  };

  return (
    <div
      className={`p-image-frame ${blueprintMode ? 'is-blueprint' : ''} ${className}`}
    >
      <img
        src={effectiveSrc}
        alt={slot.alt}
        className={`p-image-el ${imgClassName}`}
        loading={priority ? 'eager' : 'lazy'}
      />

      {onZoom && !blueprintMode && (
        <button
          type="button"
          className="p-zoom-btn"
          onClick={() => onZoom(effectiveSrc, slot.caption || slot.alt)}
          aria-label="Inspect full resolution image"
          title="Zoom image"
        >
          <Maximize2 size={15} />
        </button>
      )}

      {blueprintMode && (
        <div className="blueprint-overlay">
          <div className="blueprint-top">
            <span className="blueprint-badge">
              {isCustom ? 'CUSTOM LOCAL PREVIEW' : 'SWAPPABLE IMAGE SLOT'}
            </span>
            <span className="blueprint-ratio">{slot.recommendedRatio}</span>
          </div>

          <div className="blueprint-center">
            <div className="blueprint-slot-name">{slot.slotLabel}</div>
            <code className="blueprint-path">public{slot.src}</code>
            <div className="blueprint-size">Recommended: {slot.recommendedSize}</div>

            <div className="blueprint-actions">
              <button
                type="button"
                className="blueprint-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={14} />
                <span>Test Your Photo Here</span>
              </button>

              {isCustom && (
                <button
                  type="button"
                  className="blueprint-btn is-reset"
                  onClick={() => onOverrideImage(slot.id, null)}
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      )}
    </div>
  );
};
