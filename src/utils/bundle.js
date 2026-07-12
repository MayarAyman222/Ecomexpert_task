const DEFAULT_VARIANT_ID = "default";
const MAX_QUANTITY = 99;

export function getVariantOptions(product) {
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants;
  }

  return [{ id: DEFAULT_VARIANT_ID, label: "", hidden: true }];
}

export function getDefaultVariantId(product) {
  return getVariantOptions(product)[0].id;
}

export function clampQuantity(value, max = MAX_QUANTITY) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, Math.min(max, Math.round(number)));
}

export function hydrateConfig(catalog, source) {
  const initial = catalog.initialConfiguration || {};
  const chosenSource = source || initial;
  const stepIds = new Set((catalog.steps || []).map((step) => step.id));
  const activeStepId = stepIds.has(chosenSource.activeStepId)
    ? chosenSource.activeStepId
    : initial.activeStepId || catalog.steps?.[0]?.id || "";
  const activeVariants = {};
  const quantities = {};

  (catalog.products || []).forEach((product) => {
    const variants = getVariantOptions(product);
    const variantIds = variants.map((variant) => variant.id);
    const initialActive = initial.activeVariants?.[product.id];
    const sourceActive = chosenSource.activeVariants?.[product.id];
    const preferredActive = variantIds.includes(sourceActive)
      ? sourceActive
      : variantIds.includes(initialActive)
        ? initialActive
        : getDefaultVariantId(product);

    activeVariants[product.id] = preferredActive;
    quantities[product.id] = {};

    variants.forEach((variant) => {
      const initialQuantity = initial.quantities?.[product.id]?.[variant.id];
      const sourceQuantity = chosenSource.quantities?.[product.id]?.[variant.id];
      const max = product.categoryId === "plan" ? 1 : MAX_QUANTITY;
      quantities[product.id][variant.id] = clampQuantity(
        sourceQuantity ?? initialQuantity ?? 0,
        max
      );
    });
  });

  return { activeStepId, activeVariants, quantities };
}

export function readSavedConfig(catalog) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(catalog.storageKey);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function persistConfig(catalog, config) {
  const payload = {
    ...config,
    savedAt: new Date().toISOString()
  };

  window.localStorage.setItem(catalog.storageKey, JSON.stringify(payload));
}

export function getActiveVariantId(config, product) {
  const active = config.activeVariants?.[product.id];
  const variantIds = getVariantOptions(product).map((variant) => variant.id);
  return variantIds.includes(active) ? active : getDefaultVariantId(product);
}

export function getLineQuantity(config, product, variantId) {
  return config.quantities?.[product.id]?.[variantId] || 0;
}

export function getProductQuantity(config, product) {
  return getVariantOptions(product).reduce(
    (total, variant) => total + getLineQuantity(config, product, variant.id),
    0
  );
}

export function getStepSelectedCount(config, products) {
  return products.filter((product) => getProductQuantity(config, product) > 0).length;
}

export function buildReviewLines(catalog, config) {
  return (catalog.products || []).flatMap((product) =>
    getVariantOptions(product)
      .map((variant) => {
        const quantity = getLineQuantity(config, product, variant.id);

        if (quantity <= 0) {
          return null;
        }

        return {
          key: `${product.id}:${variant.id}`,
          product,
          variant: variant.hidden ? null : variant,
          variantId: variant.id,
          quantity,
          groupId: product.categoryId,
          compareAtTotal: (product.compareAt || product.price) * quantity,
          priceTotal: product.price * quantity
        };
      })
      .filter(Boolean)
  );
}

export function calculateTotals(lines) {
  return lines.reduce(
    (totals, line) => ({
      compareAt: totals.compareAt + line.compareAtTotal,
      price: totals.price + line.priceTotal
    }),
    { compareAt: 0, price: 0 }
  );
}
