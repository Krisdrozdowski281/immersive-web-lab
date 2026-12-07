import React from 'react';
import { ShoppingBag, Layers } from 'lucide-react';
import { PRODUCT_CONFIG } from '../data/productConfig';

interface NavbarProps {
  bagCount: number;
  blueprintMode: boolean;
  onToggleBlueprint: () => void;
  onOpenBag: () => void;
  onScrollToBuy: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  bagCount,
  blueprintMode,
  onToggleBlueprint,
  onOpenBag,
  onScrollToBuy,
}) => {
  return (
    <header className="store-nav">
      <div className="store-nav-inner">
        <a href="#top" className="nav-brand">
          <span className="nav-brand-mark" aria-hidden="true" />
          <span className="nav-brand-text">{PRODUCT_CONFIG.brand}</span>
          <span className="nav-brand-model">01</span>
        </a>

        <nav className="nav-links" aria-label="Product sections">
          <a href="#overview">Overview</a>
          <a href="#engineering">Craft</a>
          <a href="#acoustics">Acoustics</a>
          <a href="#lookbook">Lookbook</a>
          <a href="#reviews">Reviews</a>
          <a href="#specs">Specs</a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`nav-blueprint-btn ${blueprintMode ? 'is-active' : ''}`}
            onClick={onToggleBlueprint}
            title="Show exact image slot paths & test your own real product photos"
          >
            <Layers size={14} />
            <span>{blueprintMode ? 'Blueprint: ON' : 'Image Slots'}</span>
          </button>

          <button
            type="button"
            className="nav-bag-btn"
            onClick={onOpenBag}
            aria-label={`Open shopping bag with ${bagCount} items`}
          >
            <ShoppingBag size={16} />
            <span>Bag</span>
            {bagCount > 0 && <span className="nav-bag-badge">{bagCount}</span>}
          </button>

          <button type="button" className="nav-buy-pill" onClick={onScrollToBuy}>
            Order Now
          </button>
        </div>
      </div>
    </header>
  );
};
