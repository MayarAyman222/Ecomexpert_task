import { Bookmark, ShoppingCart } from "lucide-react";
import QuantityStepper from "./QuantityStepper.jsx";
import { formatCurrency } from "../utils/pricing.js";

export default function ReviewPanel({
  catalog,
  lines,
  totals,
  onQuantityChange,
  onCheckout,
  onSave,
  savedMessage,
  checkoutMessage
}) {
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const savings = Math.max(0, totals.compareAt - totals.price);
  const financing = Math.max(1, Math.ceil(totals.price / 12));

  return (
    <aside className="review-panel">
      <div className="review-card">
        <div className="review-card__layout">
          <div className="review-card__list">
            <div className="review-card__header">
              <div>
                <span className="review-card__eyebrow">Review</span>
                <h2>Your security system</h2>
                <p>{catalog.reviewDescription}</p>
              </div>
              <span className="review-card__count">{itemCount} items</span>
            </div>

            <div className="review-card__groups">
              {catalog.reviewGroups.map((group) => {
                const groupLines = lines.filter((line) => line.groupId === group.id);

                if (groupLines.length === 0) {
                  return null;
                }

                return (
                  <section key={group.id} className="review-group">
                    <h3>{group.title}</h3>
                    <div className="review-lines">
                      {groupLines.map((line) => {
                        const maxQuantity = line.product.categoryId === "plan" ? 1 : 99;
                        const label = line.product.title;
                        const priceText =
                          line.product.priceLabel ||
                          formatCurrency(line.priceTotal, catalog.currency);
                        const showCompareAt = line.compareAtTotal > line.priceTotal;

                        return (
                          <div key={line.key} className="review-line">
                            <div className="review-line__thumb">
                              <img src={line.product.image} alt="" aria-hidden="true" />
                            </div>
                            <div className="review-line__main">
                              <strong>{label}</strong>
                              {line.variant ? (
                                <span className="review-line__variant">{line.variant.label}</span>
                              ) : null}
                              <QuantityStepper
                                size="sm"
                                value={line.quantity}
                                max={maxQuantity}
                                onChange={(nextValue) =>
                                  onQuantityChange(line.product.id, line.variantId, nextValue)
                                }
                                label={`${label} review quantity`}
                              />
                            </div>
                            <div className="review-line__price">
                              {showCompareAt ? (
                                <span>
                                  {formatCurrency(line.compareAtTotal, catalog.currency)}
                                </span>
                              ) : null}
                              <strong>
                                {priceText}
                                {line.product.billingLabel ? (
                                  <small>/{line.product.billingLabel}</small>
                                ) : null}
                              </strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          <div className="review-card__summary">
            <div className="summary-row summary-row--shipping">
              <span>Fast Shipping</span>
              <strong>Free</strong>
            </div>
            <div className="returns-block">
              <div className="guarantee-seal" aria-hidden="true">
                <span>100%</span>
                <small>Happy or<br />money back</small>
              </div>
              <div>
                <strong>30-day hassle-free returns</strong>
                <p>If you're not totally in love with the products, we'll refund you 100%.</p>
              </div>
            </div>
            <div className="finance-row">
              as low as <strong>{formatCurrency(financing, catalog.currency)}/mo</strong>
            </div>
            <div className="total-row">
              <span>Total</span>
              <div>
                {totals.compareAt > totals.price ? (
                  <span>{formatCurrency(totals.compareAt, catalog.currency)}</span>
                ) : null}
                <strong>{formatCurrency(totals.price, catalog.currency)}</strong>
              </div>
            </div>
            <div className="savings-row">
              Congrats! You're saving {formatCurrency(savings, catalog.currency)} on your security
              bundle!
            </div>

            <button type="button" className="checkout-button" onClick={onCheckout}>
              <ShoppingCart size={15} />
              Checkout
            </button>

            <button type="button" className="save-system-button" onClick={onSave}>
              <Bookmark size={13} />
              Save my system for later
            </button>

            {checkoutMessage ? (
              <div className="review-message review-message--success">{checkoutMessage}</div>
            ) : null}
            {savedMessage ? (
              <div className="review-message review-message--info">{savedMessage}</div>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}
