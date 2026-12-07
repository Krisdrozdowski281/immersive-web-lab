import React, { useState } from 'react';
import { Star, BadgeCheck, ChevronDown } from 'lucide-react';
import { PRODUCT_CONFIG } from '../data/productConfig';

export const ReviewsAndSpecs: React.FC = () => {
  const [filterColor, setFilterColor] = useState<string>('All');
  const [openSpecIndex, setOpenSpecIndex] = useState<number>(0);

  const colorOptions = ['All', ...PRODUCT_CONFIG.colorways.map((c) => c.name)];
  const filteredReviews =
    filterColor === 'All'
      ? PRODUCT_CONFIG.reviews
      : PRODUCT_CONFIG.reviews.filter((r) => r.colorwayPurchased === filterColor);

  return (
    <>
      {/* Verified Owner Reviews */}
      <section id="reviews" className="reviews-section">
        <div className="store-container">
          <div className="section-head-split">
            <div>
              <span className="editorial-kicker">VERIFIED OWNERS</span>
              <h2 className="section-serif-title">
                Rated {PRODUCT_CONFIG.ratingAverage} out of 5
              </h2>
              <p className="section-subcopy">
                Across {PRODUCT_CONFIG.reviewCount} mastering engineers, architects, and frequent
                flyers worldwide.
              </p>
            </div>

            <div className="review-filters" role="group" aria-label="Filter reviews by finish">
              {colorOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`filter-pill ${filterColor === opt ? 'is-active' : ''}`}
                  onClick={() => setFilterColor(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="reviews-grid">
            {filteredReviews.map((rev) => (
              <article key={rev.id} className="review-card">
                <div className="review-top">
                  <div className="review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <span className="review-date">{rev.date}</span>
                </div>

                <h3 className="review-title">{rev.title}</h3>
                <p className="review-body">“{rev.body}”</p>

                <div className="review-footer">
                  <div>
                    <div className="review-author">
                      {rev.author}
                      {rev.verified && (
                        <span className="verified-tag">
                          <BadgeCheck size={13} />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="review-role">
                      {rev.role} · {rev.location}
                    </div>
                  </div>
                  <span className="review-finish-pill">{rev.colorwayPurchased}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Specifications Accordion */}
      <section id="specs" className="specs-section">
        <div className="store-container specs-layout">
          <div className="specs-intro">
            <span className="editorial-kicker">TECHNICAL DATA SHEET</span>
            <h2 className="section-serif-title">Specifications</h2>
            <p className="section-subcopy">
              Engineered in Copenhagen. Every unit undergoes individual left/right acoustic driver
              matching within ±0.4 dB before serialization.
            </p>
            <div className="specs-sku-pill">MODEL SKU: {PRODUCT_CONFIG.sku}</div>
          </div>

          <div className="specs-accordion">
            {PRODUCT_CONFIG.specifications.map((group, idx) => {
              const isOpen = openSpecIndex === idx;
              return (
                <div
                  key={group.category}
                  className={`spec-group ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="spec-group-trigger"
                    onClick={() => setOpenSpecIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{group.category}</span>
                    <ChevronDown size={18} className="spec-chevron" />
                  </button>

                  {isOpen && (
                    <div className="spec-group-body">
                      {group.items.map((row) => (
                        <div key={row.label} className="spec-row">
                          <span className="spec-row-label">{row.label}</span>
                          <span className="spec-row-val">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
