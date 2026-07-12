import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  size = "md",
  label = "Quantity"
}) {
  const decrementDisabled = value <= min;
  const incrementDisabled = value >= max;

  return (
    <div className={`quantity-stepper quantity-stepper--${size}`} aria-label={label}>
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={() => onChange(value - 1)}
        disabled={decrementDisabled}
        aria-label="Decrease quantity"
      >
        <Minus size={size === "sm" ? 14 : 16} />
      </button>
      <span className="quantity-stepper__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={() => onChange(value + 1)}
        disabled={incrementDisabled}
        aria-label="Increase quantity"
      >
        <Plus size={size === "sm" ? 14 : 16} />
      </button>
    </div>
  );
}
