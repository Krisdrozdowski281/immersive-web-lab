import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, Tag } from 'lucide-react';
import { PRODUCT_CONFIG, ProductColorway, ProductEdition } from '../data/productConfig';

export interface CartItem {
  key: string;
  colorway: ProductColorway;
  edition: ProductEdition;
  engraving: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  customOverrides: Record<string, string>;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  customOverrides,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPct: number;
    label: string;
  } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.edition.price * item.quantity,
    0
  );
  const discountAmount = appliedPromo
    ? Math.round((subtotal * appliedPromo.discountPct) / 100)
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const match = PRODUCT_CONFIG.promoCodes[code];
    if (match) {
      setAppliedPromo({ code, ...match });
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('Try promo code STUDIO10 for 10% off.');
    }
  };

  const handleCheckout = () => {
    const id = `AUR-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderNumber(id);
    setCheckedOut(true);
    onClearBag();
  };

  const handleClose = () => {
    setCheckedOut(false);
    onClose();
  };

  return (
    <div className="drawer-backdrop" onClick={handleClose} role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <div className="cart-header-title">
            <ShoppingBag size={18} />
            <h2>Your Bag</h2>
            {items.length > 0 && (
              <span className="cart-count-pill">
                {items.reduce((acc, i) => acc + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={handleClose}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </div>

        {checkedOut ? (
          <div className="checkout-success">
            <CheckCircle2 size={46} strokeWidth={1.5} />
            <h3>Reservation Confirmed</h3>
            <p className="checkout-order-id">ORDER #{orderNumber}</p>
            <p className="checkout-msg">
              Thank you for ordering {PRODUCT_CONFIG.modelName}. This is an interactive storefront
              checkout preview—connect Stripe or Shopify Storefront API to accept live payments.
            </p>
            <button type="button" className="add-to-bag-btn" onClick={handleClose}>
              Continue Exploring
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <ShoppingBag size={36} strokeWidth={1.25} />
            <h3>Your bag is empty</h3>
            <p>Select a titanium finish and edition to configure your Auralis 01.</p>
            <button type="button" className="cart-continue-btn" onClick={handleClose}>
              Return to Product
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {items.map((item) => {
                const thumbSrc =
                  customOverrides[item.colorway.image.id] || item.colorway.image.src;
                return (
                  <div key={item.key} className="cart-item">
                    <div className="cart-item-thumb">
                      <img src={thumbSrc} alt={item.colorway.name} />
                    </div>

                    <div className="cart-item-info">
                      <div className="cart-item-top">
                        <h4>{PRODUCT_CONFIG.modelName}</h4>
                        <span className="cart-item-price">
                          {PRODUCT_CONFIG.currency}
                          {item.edition.price * item.quantity}
                        </span>
                      </div>
                      <div className="cart-item-meta">
                        {item.colorway.name} · {item.edition.name}
                      </div>
                      {item.engraving && (
                        <div className="cart-item-engraving">
                          Engraving: “{item.engraving.toUpperCase()}”
                        </div>
                      )}

                      <div className="cart-item-controls">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-footer">
              {/* Promo Code Input */}
              <form className="promo-form" onSubmit={handleApplyPromo}>
                <div className="promo-input-wrap">
                  <Tag size={13} />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try STUDIO10)"
                    aria-label="Promo code"
                  />
                </div>
                <button type="submit">Apply</button>
              </form>
              {promoError && <div className="promo-error">{promoError}</div>}
              {appliedPromo && (
                <div className="promo-applied">
                  <span>
                    {appliedPromo.code} — {appliedPromo.label}
                  </span>
                  <button type="button" onClick={() => setAppliedPromo(null)}>
                    Remove
                  </button>
                </div>
              )}

              <div className="cart-totals">
                <div className="cart-total-row">
                  <span>Subtotal</span>
                  <span>
                    {PRODUCT_CONFIG.currency}
                    {subtotal}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="cart-total-row is-discount">
                    <span>Privilege Discount</span>
                    <span>
                      -{PRODUCT_CONFIG.currency}
                      {discountAmount}
                    </span>
                  </div>
                )}
                <div className="cart-total-row">
                  <span>Express Insured Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="cart-total-row is-grand">
                  <span>Total</span>
                  <span>
                    {PRODUCT_CONFIG.currency}
                    {total}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="add-to-bag-btn"
                onClick={handleCheckout}
              >
                Express Checkout — {PRODUCT_CONFIG.currency}
                {total}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
