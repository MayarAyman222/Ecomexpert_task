export default function VariantSelector({ product, activeVariantId, onSelect }) {
  if (!product.variants?.length) {
    return null;
  }

  return (
    <div className="variant-selector" aria-label={`${product.title} variants`}>
      {product.variants.map((variant) => {
        const isActive = variant.id === activeVariantId;

        return (
          <button
            key={variant.id}
            type="button"
            className={`variant-chip ${isActive ? "variant-chip--active" : ""}`}
            onClick={() => onSelect(variant.id)}
            aria-pressed={isActive}
          >
            <span
              className="variant-chip__swatch"
              style={{ backgroundColor: variant.swatch }}
              aria-hidden="true"
            />
            <span>{variant.label}</span>
          </button>
        );
      })}
    </div>
  );
}
