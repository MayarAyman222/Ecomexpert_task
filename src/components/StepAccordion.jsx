import {
  Camera,
  ChevronDown,
  ChevronUp,
  LockKeyhole,
  Radar,
  ShieldCheck
} from "lucide-react";
import ProductCard from "./ProductCard.jsx";

const icons = {
  camera: Camera,
  shield: ShieldCheck,
  radar: Radar,
  lock: LockKeyhole
};

export default function StepAccordion({
  step,
  products,
  isOpen,
  selectedCount,
  activeVariants,
  quantities,
  currency,
  onToggle,
  onNext,
  onVariantSelect,
  onQuantityChange,
  getActiveVariantId,
  getLineQuantity,
  getProductQuantity
}) {
  const Icon = icons[step.icon] || ShieldCheck;

  return (
    <section className={`step-panel ${isOpen ? "step-panel--open" : ""}`}>
      <button
        type="button"
        className="step-panel__header"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="step-panel__icon">
          <Icon size={22} />
        </span>
        <span className="step-panel__title-block">
          <span className="step-panel__eyebrow">{step.eyebrow}</span>
          <span className="step-panel__title">{step.title}</span>
        </span>
        <span className="step-panel__state">
          {selectedCount > 0 ? <span>{selectedCount} selected</span> : null}
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </span>
      </button>

      {isOpen ? (
        <div className="step-panel__body">
          <div className="product-grid">
            {products.map((product) => {
              const activeVariantId = getActiveVariantId({ activeVariants, quantities }, product);

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  activeVariantId={activeVariantId}
                  activeQuantity={getLineQuantity(
                    { activeVariants, quantities },
                    product,
                    activeVariantId
                  )}
                  productQuantity={getProductQuantity({ activeVariants, quantities }, product)}
                  currency={currency}
                  onVariantSelect={onVariantSelect}
                  onQuantityChange={onQuantityChange}
                />
              );
            })}
          </div>
          <div className="step-panel__actions">
            <button type="button" className="step-panel__next" onClick={onNext}>
              {step.nextLabel}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
