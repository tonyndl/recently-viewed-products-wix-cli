// src/shared/sale.ts

export type SaleCycle = "MONTH" | "YEAR";

/** A Dev Center sale as it reaches this app's plan prices — the largest live
 *  discount across plans and cycles. Computed by `readSale`. */
export interface AppSale {
  saleId: string;
  saleType: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  /** The largest discount across plans and cycles. */
  amount: number;
  /** True when plans or cycles are discounted by different amounts. */
  varies: boolean;
  /** Names of the discounted plans, in Dev Center order. */
  planNames: string[];
  /** True when every paid plan has the discount. */
  allPlans: boolean;
  /** Set when only this billing cycle is discounted while the plans offer others. */
  cycle: SaleCycle | null;
  /** ISO. Empty when Wix sent no bound. */
  startsAt: string;
  endsAt: string;
}

function isoDate(value: unknown): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function priceCycle(price: Record<string, unknown>): SaleCycle | null {
  const cycle = (price.billingCycle as Record<string, unknown> | undefined) ?? {};
  const duration = (cycle.cycleDuration as Record<string, unknown> | undefined) ?? {};
  const unit = String(duration.unit ?? "").toUpperCase();
  return unit === "MONTH" || unit === "YEAR" ? unit : null;
}

/** Whether a sale is running at `now`. An open bound counts as open. */
export function isSaleLive(sale: AppSale | null, now = Date.now()): sale is AppSale {
  if (!sale) return false;
  if (sale.startsAt && Date.parse(sale.startsAt) > now) return false;
  if (sale.endsAt && Date.parse(sale.endsAt) <= now) return false;
  return true;
}

/** Decodes Wix's HTML-entity currency symbol (`&#36;` → `$`). */
export function decodeCurrencySymbol(symbol: unknown): string {
  return String(symbol ?? "$").replace(/&#(\d+);/g, (_, code) =>
    String.fromCharCode(Number(code)),
  );
}

/**
 * Collapses the per-price sale discounts in a `listAppPlansByAppId` response
 * into one `AppSale`, or null when no paid price carries a live sale.
 *
 * Free trials arrive through the same discount field with no amount, so they
 * are skipped. The largest discount wins; `varies` says whether plans or
 * cycles were discounted unequally.
 */
export function readSale(groups: unknown[]): AppSale | null {
  const found: (AppSale & { planName: string; priceCycle: SaleCycle | null })[] = [];
  const paidPlans = new Set<string>();
  const paidCycles = new Set<SaleCycle>();

  for (const group of groups) {
    const plans = ((group as { plans?: unknown[] }).plans ?? []) as Record<string, unknown>[];
    for (const plan of plans) {
      const planName = String(plan.name ?? plan.vendorId ?? "");
      const prices = (plan.prices as Record<string, unknown>[] | undefined) ?? [];
      const paidPrices = prices.filter((p) => Number(p.totalPrice ?? p.price) > 0);
      if (planName && paidPrices.length > 0) paidPlans.add(planName);
      for (const p of paidPrices) {
        const cycle = priceCycle(p);
        if (cycle) paidCycles.add(cycle);
      }
      for (const price of prices) {
        const discount = price.discount as Record<string, unknown> | undefined;
        if (!discount) continue;
        const type = String(discount.type ?? "");
        if (type !== "PERCENTAGE" && type !== "FIXED_AMOUNT") continue;
        const amount = Number(discount.amount);
        if (!Number.isFinite(amount) || amount <= 0) continue;
        const source = (discount.saleOptions ?? discount.saleSource ?? null) as Record<
          string,
          unknown
        > | null;
        const sourceType = String(discount.sourceType ?? "");
        if (!source && sourceType !== "SALE") continue;
        found.push({
          saleId: String(source?.saleId ?? ""),
          saleType: String(source?.saleType ?? ""),
          discountType: type,
          amount,
          varies: false,
          planNames: [],
          allPlans: false,
          cycle: null,
          startsAt: isoDate(source?.startDate),
          endsAt: isoDate(source?.endDate),
          planName,
          priceCycle: priceCycle(price),
        });
      }
    }
  }

  const now = Date.now();
  const live = found.filter((sale) => !sale.endsAt || Date.parse(sale.endsAt) > now);
  if (live.length === 0) return null;
  const percent = live.filter((s) => s.discountType === "PERCENTAGE");
  const fixed = live.filter((s) => s.discountType === "FIXED_AMOUNT");
  const pool = percent.length >= fixed.length ? percent : fixed;
  const best = pool.reduce((a, b) => (b.amount > a.amount ? b : a));
  const planNames = [...new Set(pool.map((s) => s.planName).filter(Boolean))];
  const saleCycles = new Set(pool.map((s) => s.priceCycle));
  const [onlyCycle] = [...saleCycles];
  return {
    saleId: best.saleId,
    saleType: best.saleType,
    discountType: best.discountType,
    amount: best.amount,
    varies: pool.some((s) => s.amount !== best.amount),
    planNames,
    allPlans: planNames.length > 0 && [...paidPlans].every((n) => planNames.includes(n)),
    cycle: saleCycles.size === 1 && onlyCycle && paidCycles.size > 1 ? onlyCycle : null,
    startsAt: best.startsAt,
    endsAt: best.endsAt,
  };
}
