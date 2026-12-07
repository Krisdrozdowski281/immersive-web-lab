import React, { useEffect, useState } from 'react';
import { Layers, ArrowUpRight } from 'lucide-react';
import {
  PRODUCT_CONFIG,
  ProductColorway,
  ProductEdition,
} from './data/productConfig';
import { Navbar } from './components/Navbar';
import { ProductHeroBuyBox } from './components/ProductHeroBuyBox';
import { EngineeringSection } from './components/EngineeringSection';
import { EditorialLookbook } from './components/EditorialLookbook';
import { ReviewsAndSpecs } from './components/ReviewsAndSpecs';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { StickyBuyBar, ImageLightbox } from './components/StickyBuyBar';

export const App: React.FC = () => {
  const [selectedColorway, setSelectedColorway] = useState<ProductColorway>(
    PRODUCT_CONFIG.colorways[0]
  );
  const [selectedEdition, setSelectedEdition] = useState<ProductEdition>(
    PRODUCT_CONFIG.editions[0]
  );
  const [engravingText, setEngravingText] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);

  // Image Blueprint Mode lets the user inspect every real-image slot path & test local photos live
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [customOverrides, setCustomOverrides] = useState<Record<string, string>>({});

  const [zoomImage, setZoomImage] = useState<{ src: string; caption: string } | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Show sticky quick-buy bar once scrolled past hero
  useEffect(() => {
    const onScroll = () => {
      setShowStickyBar(window.scrollY > 740);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close lightbox/drawer on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomImage(null);
        setBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOverrideImage = (slotId: string, objectUrl: string | null) => {
    setCustomOverrides((prev) => {
      const next = { ...prev };
      if (prev[slotId]) {
        URL.revokeObjectURL(prev[slotId]);
      }
      if (objectUrl) {
        next[slotId] = objectUrl;
      } else {
        delete next[slotId];
      }
      return next;
    });
  };

  const handleAddToBag = () => {
    const cleanEngraving = engravingText.trim();
    const key = `${selectedColorway.id}::${selectedEdition.id}::${cleanEngraving.toUpperCase()}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          colorway: selectedColorway,
          edition: selectedEdition,
          engraving: cleanEngraving,
          quantity: 1,
        },
      ];
    });

    setBagOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div id="top" className="store-root">
      {/* Subtle Blueprint Helper Banner when Image Slots Mode is Active */}
      {blueprintMode && (
        <div className="blueprint-banner">
          <div className="store-container blueprint-banner-inner">
            <span>
              <strong>Image Blueprint Mode Active:</strong> Click{' '}
              <em>“Test Your Photo Here”</em> on any slot to preview your real product images
              instantly, or drop files into <code>public/images/product/</code> and edit{' '}
              <code>src/data/productConfig.ts</code>.
            </span>
            <button type="button" onClick={() => setBlueprintMode(false)}>
              Exit Blueprint
            </button>
          </div>
        </div>
      )}

      <Navbar
        bagCount={totalBagCount}
        blueprintMode={blueprintMode}
        onToggleBlueprint={() => setBlueprintMode((v) => !v)}
        onOpenBag={() => setBagOpen(true)}
        onScrollToBuy={() => {
          document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <main>
        <ProductHeroBuyBox
          selectedColorway={selectedColorway}
          selectedEdition={selectedEdition}
          engravingText={engravingText}
          blueprintMode={blueprintMode}
          customOverrides={customOverrides}
          onSelectColorway={setSelectedColorway}
          onSelectEdition={setSelectedEdition}
          onChangeEngraving={setEngravingText}
          onOverrideImage={handleOverrideImage}
          onAddToBag={handleAddToBag}
          onZoomImage={(src, caption) => setZoomImage({ src, caption })}
        />

        <EngineeringSection
          blueprintMode={blueprintMode}
          customOverrides={customOverrides}
          onOverrideImage={handleOverrideImage}
          onZoomImage={(src, caption) => setZoomImage({ src, caption })}
        />

        <EditorialLookbook
          selectedColorway={selectedColorway}
          selectedEdition={selectedEdition}
          blueprintMode={blueprintMode}
          customOverrides={customOverrides}
          onSelectColorway={(cw) => {
            setSelectedColorway(cw);
          }}
          onOverrideImage={handleOverrideImage}
          onZoomImage={(src, caption) => setZoomImage({ src, caption })}
        />

        <ReviewsAndSpecs />
      </main>

      {/* Architectural Storefront Footer */}
      <footer className="store-footer">
        <div className="store-container footer-grid">
          <div className="footer-brand-col">
            <div className="footer-brand-name">
              {PRODUCT_CONFIG.brand} <span>01</span>
            </div>
            <p className="footer-brand-copy">
              Acoustic instruments milled from solid metal and natural leather in Copenhagen.
              Built for repairability and decades of quiet permanence.
            </p>
            <button
              type="button"
              className="footer-blueprint-btn"
              onClick={() => setBlueprintMode((v) => !v)}
            >
              <Layers size={14} />
              <span>
                {blueprintMode ? 'Hide Real-Image Blueprint' : 'Inspect Real-Image Slots'}
              </span>
            </button>
          </div>

          <div className="footer-links-col">
            <h4>Product</h4>
            <a href="#overview">Configure Auralis 01</a>
            <a href="#engineering">Industrial Craft</a>
            <a href="#acoustics">Acoustic Voicings</a>
            <a href="#specs">Technical Data Sheet</a>
          </div>

          <div className="footer-links-col">
            <h4>Client Services</h4>
            <a href="#reviews">Owner Reviews</a>
            <a href="#overview" onClick={(e) => { e.preventDefault(); setBagOpen(true); }}>
              Shopping Bag ({totalBagCount})
            </a>
            <a href="#specs">30-Day Home Audition</a>
            <a href="#specs">2-Year Global Warranty</a>
          </div>

          <div className="footer-swap-card">
            <span className="footer-swap-tag">READY FOR REAL PHOTOS</span>
            <h4>Swap in your own product</h4>
            <p>
              Every image slot is mapped in <code>src/data/productConfig.ts</code>. Drop your real
              product shots into <code>public/images/product/</code> or test them right now in the
              browser.
            </p>
            <button
              type="button"
              className="footer-swap-link"
              onClick={() => {
                setBlueprintMode(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span>Open Live Slot Inspector</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div className="store-container footer-bottom">
          <span>© 2026 {PRODUCT_CONFIG.brand} ACOUSTICS APS · COPENHAGEN</span>
          <span>PROMO CODE: STUDIO10 FOR 10% PRIVILEGE</span>
        </div>
      </footer>

      <StickyBuyBar
        visible={showStickyBar && !bagOpen}
        selectedColorway={selectedColorway}
        selectedEdition={selectedEdition}
        customOverrides={customOverrides}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={bagOpen}
        items={cartItems}
        customOverrides={customOverrides}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCartItems([])}
      />

      <ImageLightbox image={zoomImage} onClose={() => setZoomImage(null)} />
    </div>
  );
};

export default App;
