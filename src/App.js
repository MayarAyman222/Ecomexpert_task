import { useEffect, useMemo, useState } from "react";
import bundleFallback from "./data/bundle.json";
import StepAccordion from "./components/StepAccordion.jsx";
import ReviewPanel from "./components/ReviewPanel.jsx";
import {
  buildReviewLines,
  calculateTotals,
  clampQuantity,
  getActiveVariantId,
  getLineQuantity,
  getProductQuantity,
  getStepSelectedCount,
  hydrateConfig,
  persistConfig,
  readSavedConfig
} from "./utils/bundle.js";

function getInitialConfig(catalog) {
  return hydrateConfig(catalog, readSavedConfig(catalog));
}

export default function App() {
  const [catalog, setCatalog] = useState(bundleFallback);
  const [config, setConfig] = useState(() => getInitialConfig(bundleFallback));
  const [savedMessage, setSavedMessage] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    fetch("/api/bundle")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Bundle API unavailable");
        }

        return response.json();
      })
      .then((data) => {
        if (!mounted) {
          return;
        }

        setCatalog(data);
        setConfig((currentConfig) =>
          hydrateConfig(data, readSavedConfig(data) || currentConfig)
        );
      })
      .catch(() => {
        setCatalog(bundleFallback);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const productsById = useMemo(() => {
    return new Map(catalog.products.map((product) => [product.id, product]));
  }, [catalog.products]);

  const reviewLines = useMemo(() => buildReviewLines(catalog, config), [catalog, config]);
  const totals = useMemo(() => calculateTotals(reviewLines), [reviewLines]);

  const handleToggleStep = (stepId) => {
    setConfig((currentConfig) => ({
      ...currentConfig,
      activeStepId: currentConfig.activeStepId === stepId ? "" : stepId
    }));
  };

  const handleNextStep = (stepId) => {
    const index = catalog.steps.findIndex((step) => step.id === stepId);
    const nextStep = catalog.steps[index + 1] || catalog.steps[index];

    setConfig((currentConfig) => ({
      ...currentConfig,
      activeStepId: nextStep.id
    }));
  };

  const handleVariantSelect = (productId, variantId) => {
    setConfig((currentConfig) => ({
      ...currentConfig,
      activeVariants: {
        ...currentConfig.activeVariants,
        [productId]: variantId
      }
    }));
  };

  const handleQuantityChange = (productId, variantId, nextValue) => {
    const product = productsById.get(productId);

    if (!product) {
      return;
    }

    setConfig((currentConfig) => {
      const max = product.categoryId === "plan" ? 1 : 99;
      const quantity = clampQuantity(nextValue, max);
      const quantities = {
        ...currentConfig.quantities,
        [productId]: {
          ...currentConfig.quantities[productId],
          [variantId]: quantity
        }
      };

      if (product.categoryId === "plan" && quantity > 0) {
        catalog.products
          .filter((item) => item.categoryId === "plan" && item.id !== productId)
          .forEach((planProduct) => {
            quantities[planProduct.id] = Object.keys(
              quantities[planProduct.id] || { default: 0 }
            ).reduce((nextQuantities, key) => {
              nextQuantities[key] = 0;
              return nextQuantities;
            }, {});
          });
      }

      return { ...currentConfig, quantities };
    });

    setSavedMessage("");
    setCheckoutMessage("");
  };

  const handleSave = () => {
    persistConfig(catalog, config);
    setSavedMessage("Saved. This exact configuration will restore when you come back.");
    setCheckoutMessage("");
  };

  const handleCheckout = () => {
    setCheckoutMessage("Checkout is a prototype placeholder. Your system is ready.");
    setSavedMessage("");
  };

  return (
    <main className="app-shell">
      <div className="container-fluid bundle-layout">
        <section className="builder-column" aria-label="Bundle builder">
          <div className="builder-heading">
            <h1>Let's get started!</h1>
          </div>

          <div className="accordion-stack">
            {catalog.steps.map((step) => {
              const stepProducts = step.productIds.map((id) => productsById.get(id)).filter(Boolean);
              const isOpen = config.activeStepId === step.id;

              return (
                <StepAccordion
                  key={step.id}
                  step={step}
                  products={stepProducts}
                  isOpen={isOpen}
                  selectedCount={getStepSelectedCount(config, stepProducts)}
                  activeVariants={config.activeVariants}
                  quantities={config.quantities}
                  currency={catalog.currency}
                  onToggle={() => handleToggleStep(step.id)}
                  onNext={() => handleNextStep(step.id)}
                  onVariantSelect={handleVariantSelect}
                  onQuantityChange={handleQuantityChange}
                  getActiveVariantId={getActiveVariantId}
                  getLineQuantity={getLineQuantity}
                  getProductQuantity={getProductQuantity}
                />
              );
            })}
          </div>
        </section>

        <ReviewPanel
          catalog={catalog}
          lines={reviewLines}
          totals={totals}
          onQuantityChange={handleQuantityChange}
          onCheckout={handleCheckout}
          onSave={handleSave}
          savedMessage={savedMessage}
          checkoutMessage={checkoutMessage}
        />
      </div>
    </main>
  );
}
