# Wix App Pricing Tab — Common Bugs & the Canonical Fix

A reusable checklist for the **Plan & Upgrade** tab across all our Wix CLI apps.
Three related bugs kept recurring; this documents the symptoms, the root causes,
and the one `buildPricingTiers` pattern that fixes all of them. Apply it wherever a
dashboard renders app pricing from `appPlans.listAppPlansByAppId`.

---

## Symptoms

1. **"See pricing →" instead of a price.** The Premium card shows a fallback link
   rather than "$6.50 /month", even after releasing.
2. **Two (or more) "Most Popular" badges.** Every paid plan gets the badge.
3. **A stray plan card (e.g. "Basic") appears** — often a free-to-install
   placeholder or a plan that duplicates Free — and won't go away even after
   toggling "Show in App Market" off.
4. **Yearly price labelled "/month"** with no hint it's billed annually.

---

## Root causes

### A. Wrong `cycleType` enum (causes "See pricing →")

The App Plans API (`listAppPlansByAppId`) does **not** use `"MONTHLY"` / `"YEARLY"`.
Its `billingCycle.cycleType` is only:

```
"ONE_TIME" | "RECURRING" | "UNKNOWN_UNIT"
```

The month-vs-year distinction lives in **`billingCycle.cycleDuration.unit`**
(`"MONTH"` | `"YEAR"`). So code like this **never matches** and leaves the price
`undefined`, which the card renders as "See pricing →":

```ts
// ❌ WRONG — cycleType is never "MONTHLY"/"YEARLY"
const monthly = plan.prices.find((p) => p.billingCycle.cycleType === "MONTHLY");
const yearly  = plan.prices.find((p) => p.billingCycle.cycleType === "YEARLY");
```

```ts
// ✅ RIGHT — match on the duration unit
const monthly = plan.prices.find((p) => p.billingCycle?.cycleDuration?.unit === "MONTH");
const yearly  = plan.prices.find((p) => p.billingCycle?.cycleDuration?.unit === "YEAR");
```

> Verified against the docs:
> https://dev.wix.com/docs/api-reference/app-management/app-billing/app-plans/list-app-plans-by-app-id
> Also note: for yearly plans the API already returns the **per-month** figure —
> do NOT divide by 12.

### B. Mapping every plan to its own card (causes stray "Basic" + multiple badges)

`listAppPlansByAppId` returns **every activated plan**, regardless of the
"Show in App Market" toggle. If the builder does `plans.map(... one card each ...)`
and hardcodes `popular: true`, then any extra internal plan shows up as its own
card, each wearing "Most Popular".

Toggling "Show in App Market" off does **not** remove a plan from this API — only
**deleting** it in Dev Center → Pricing does. But the dashboard shouldn't depend on
that: it should render a fixed **Free + Premium** shape and pull the Premium price
from whichever live plan actually has one.

### C. Static "/month" label (causes the yearly confusion)

The yearly amount is a monthly-equivalent, so the suffix must say so.

---

## The canonical fix: always build `[Free, Premium]`

Render exactly two cards. Premium's price / benefits / plan id come **live** from
Wix once published; a hardcoded Premium is used **only** before publish (empty API).
Extra plans are collapsed away — impossible to render a stray card.

```ts
export const buildPricingTiers = (planPricing: PlanPricing | null): PricingTier[] => {
  const freeTier: PricingTier = { name: "Free", features: FREE_FEATURES };

  const fallbackPremium: PricingTier = {
    name: "Premium",
    features: PREMIUM_FEATURES,
    popular: true,
    monthlyPrice: "6.5",   // keep in sync with Dev Center → Pricing
    yearlyPrice: "4.9",
    savingsPercent: 25,
  };

  // null → still loading; empty → not published yet. Fall back either way.
  if (!planPricing?.plans.length) return [freeTier, fallbackPremium];

  const { plans, showPriceWithTax } = planPricing;
  const priceKey = showPriceWithTax ? "totalPrice" : "priceBeforeTax";

  const hasMonthly = (p: PlanPrice) => p.billingCycle?.cycleDuration?.unit === "MONTH";
  const hasYearly  = (p: PlanPrice) => p.billingCycle?.cycleDuration?.unit === "YEAR";

  // The paid plan is the one carrying a real recurring price. A free-to-install
  // "Basic" placeholder has no priced entry, so it is skipped.
  const monthlyPlan  = plans.find((p) => p.prices.some(hasMonthly)) ?? plans[0];
  const monthlyEntry = monthlyPlan.prices.find(hasMonthly);
  const yearlyPlan   = plans.find((p) => p.prices.some(hasYearly));
  const yearlyEntry  = yearlyPlan?.prices.find(hasYearly);

  const monthly = monthlyEntry?.[priceKey];
  const yearly  = yearlyEntry?.[priceKey];

  let savingsPercent: number | undefined;
  if (monthly && yearly) {
    const m = parseFloat(monthly), y = parseFloat(yearly);
    if (m > 0) savingsPercent = Math.round(((m - y) / m) * 100);
  }

  const premiumTier: PricingTier = {
    name: "Premium",
    planId: monthlyEntry ? monthlyPlan._id : undefined,
    yearlyPlanId: yearlyEntry ? yearlyPlan?._id : undefined,
    monthlyPrice: monthly,   // RAW string; the card formats it
    yearlyPrice: yearly,
    savingsPercent,
    features: monthlyPlan.benefits.length ? monthlyPlan.benefits : PREMIUM_FEATURES,
    popular: true,
  };

  return [freeTier, premiumTier];
};
```

### Card: label the yearly price honestly

```tsx
const price = isYearly ? tier.yearlyPrice : tier.monthlyPrice;
const displayPrice = price ? formatPrice(price, currency) : null;
...
<Text weight="bold">{displayPrice}</Text>
<Text size="small" secondary>
  {isYearly ? "/month, billed yearly" : "/month"}
</Text>
```

### Badge: it falls out for free

Because there is only ever one Premium tier, `popular: true` on it can never
double-up. No "pick the priciest" logic needed.

---

## Why this satisfies "live when published, hardcoded before publish"

- **Before publish:** `listAppPlansByAppId` returns no activated plans →
  `plans.length === 0` → the hardcoded `fallbackPremium` shows.
- **After publish:** the plan is activated → the API returns it → the live
  price / benefits / discount render, and the hardcoded values are never used.

---

## Apply-to-every-app checklist

- [ ] Price lookups match on `cycleDuration.unit === "MONTH" | "YEAR"`, **not**
      `cycleType === "MONTHLY"/"YEARLY"`.
- [ ] `buildPricingTiers` returns a fixed **`[Free, Premium]`**, not one card per
      plan.
- [ ] Premium price/benefits/planId sourced from the live plan that has a price;
      hardcoded Premium used **only** when `plans.length === 0`.
- [ ] Hardcoded fallback numbers match Dev Center → Pricing.
- [ ] Yearly price labelled `"/month, billed yearly"`.
- [ ] `popular: true` set on the single Premium tier only.
- [ ] Don't rely on the "Show in App Market" toggle to hide a plan from the
      dashboard — the dashboard already collapses extras. To remove a plan from
      the **public** App Market pricing page, **delete** it in Dev Center → Pricing.
- [ ] Remember: pricing changes reach installed dashboards only after a
      `wix release` + app update.

---

## Gotchas

- **`listAppPlansByAppId` ignores the "Show in App Market" toggle** — it returns
  every *activated* plan. Only deleting a plan removes it from the API.
- **The public App Market pricing page is rendered by Wix**, from Dev Center →
  Pricing — the dashboard collapse does NOT affect it. Delete unwanted plans there.
- **`showPriceWithTax`** decides `totalPrice` vs `priceBeforeTax`; honor it.
- **Releasing can't fix a field-mapping bug** — if it still says "See pricing"
  after release, it's cause **A** (wrong enum), not a propagation delay.
