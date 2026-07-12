export function formatCurrency(value, currency = "USD") {
  const cents = Math.round(Number(value || 0) * 100) % 100;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents === 0 ? 0 : 2,
    maximumFractionDigits: cents === 0 ? 0 : 2
  }).format(value);
}
