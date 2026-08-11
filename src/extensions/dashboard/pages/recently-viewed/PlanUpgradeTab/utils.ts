import { FREE_FEATURES, PREMIUM_FEATURES } from "../upgradeUtils";

// Transforms the raw `PlanPricing` from the Wix API into `PricingTier[]`.
//
// Important: both `monthlyPrice` and `yearlyPrice` are monthly-equivalent
// amounts from the Wix API — do NOT divide `yearlyPrice` by 12 for display.
export const buildPricingTiers = (
  planPricing: PlanPricing | null,
): PricingTier[] => {
  const freeTier: PricingTier = { name: "Free", features: FREE_FEATURES };

  // Static fallback used ONLY before publish (empty/loading API). Keep the
  // numbers in sync with Dev Center → Pricing.
  const fallbackPremium: PricingTier = {
    name: "Premium",
    features: PREMIUM_FEATURES,
    popular: true,
    monthlyPrice: "3",
    yearlyPrice: "2.20",
    savingsPercent: 27,
  };

  // null → still loading; empty → not published yet. Fall back either way.
  if (!planPricing?.plans.length) return [freeTier, fallbackPremium];

  const { plans, showPriceWithTax } = planPricing;
  const priceKey = showPriceWithTax ? "totalPrice" : "priceBeforeTax";

  // The App Plans API does NOT use cycleType "MONTHLY"/"YEARLY" — that enum is
  // only ONE_TIME/RECURRING/UNKNOWN_UNIT. The month-vs-year distinction lives in
  // cycleDuration.unit. Matching on cycleType left prices undefined ("See
  // pricing →"). Note: yearly prices are already returned per-month.
  const hasMonthly = (p: PlanPrice) =>
    p.billingCycle?.cycleDuration?.unit === "MONTH";
  const hasYearly = (p: PlanPrice) =>
    p.billingCycle?.cycleDuration?.unit === "YEAR";

  // Render a fixed [Free, Premium] shape — listAppPlansByAppId returns EVERY
  // activated plan (ignoring "Show in App Market"), so a free-to-install "Basic"
  // placeholder would otherwise render as its own stray card with a duplicate
  // "Most Popular" badge. The paid plan is the one carrying a real recurring
  // price; a placeholder with no priced entry is skipped.
  const monthlyPlan = plans.find((p) => p.prices.some(hasMonthly)) ?? plans[0];
  const monthlyEntry = monthlyPlan.prices.find(hasMonthly);
  const yearlyPlan = plans.find((p) => p.prices.some(hasYearly));
  const yearlyEntry = yearlyPlan?.prices.find(hasYearly);

  const monthly = monthlyEntry?.[priceKey];
  const yearly = yearlyEntry?.[priceKey];

  let savingsPercent: number | undefined;
  if (monthly && yearly) {
    const m = parseFloat(monthly);
    const y = parseFloat(yearly);
    if (m > 0) savingsPercent = Math.round(((m - y) / m) * 100);
  }

  const premiumTier: PricingTier = {
    name: "Premium",
    planId: monthlyEntry ? monthlyPlan._id : undefined,
    yearlyPlanId: yearlyEntry ? yearlyPlan?._id : undefined,
    monthlyPrice: monthly, // RAW string; the card formats it
    yearlyPrice: yearly,
    savingsPercent,
    // Curated list (not the raw Wix benefits) so the dashboard stays consistent.
    // Mirror it in Dev Center → Pricing so the App Market page matches.
    features: PREMIUM_FEATURES,
    popular: true,
  };

  return [freeTier, premiumTier];
};
