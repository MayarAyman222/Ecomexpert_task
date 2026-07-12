import QuantityStepper from "./QuantityStepper.jsx";
import VariantSelector from "./VariantSelector.jsx";
import { formatCurrency } from "../utils/pricing.js";

export default function ProductCard({
  product,
  activeVariantId,
  activeQuantity,
  productQuantity,
  currency,
  onVariantSelect,
  onQuantityChange
}) {
  const selected = productQuantity > 0;
  const maxQuantity = product.categoryId === "plan" ? 1 : 99;
  const priceText = product.priceLabel || formatCurrency(product.price, currency);
  const showCompareAt = product.compareAt > product.price;

  return (
    <article className={`product-card ${selected ? "product-card--selected" : ""}`}>
      {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}

      <div className="product-card__media">
        <img src={product.image} alt="" aria-hidden="true" />
      </div>

      <div className="product-card__content">
        <h3>{product.title}</h3>
        <p>{product.description}</p>
        <a href={product.learnMoreUrl} className="product-card__link">
          Learn More
        </a>
      </div>

      <VariantSelector
        product={product}
        activeVariantId={activeVariantId}
        onSelect={(variantId) => onVariantSelect(product.id, variantId)}
      />

      <div className="product-card__footer">
        <QuantityStepper
          value={activeQuantity}
          max={maxQuantity}
          onChange={(nextValue) => onQuantityChange(product.id, activeVariantId, nextValue)}
          label={`${product.title} quantity`}
        />
        <div className="product-card__price">
          {showCompareAt ? (
            <span className="product-card__compare">
              {formatCurrency(product.compareAt, currency)}
            </span>
          ) : null}
          <strong>
            {priceText}
            {product.billingLabel ? <small>/{product.billingLabel}</small> : null}
          </strong>
        </div>
      </div>
    </article>
  );
}
