# Dev Center sale banner — reusable implementation

A dashboard **and** editor-panel banner that shows a running **Dev Center sale** —
"Save 40% on any paid plan", a live countdown, a dismiss ×, and a "Get the deal"
button. The offer is read from the app's own plan prices, so **nothing is
hardcoded**: when no sale is live in the Dev Center, `readSale` returns `null` and
the banner never renders.

Ported from the Canva integration app; this is the version running in
**Map & Store Locator Pro**. Copy it into any PURPLE Wix CLI (Astro) app.


---

## Works on BOTH themes — do not gate it on Wix Studio

The banner is **theme-agnostic**. Its look (the violet gradient, the tilted `-40%`
sticker, the blurred blobs, the countdown chips) is drawn from **hardcoded hex**,
not WDS theme tokens, so it is identical whether the app is on the old default
theme or the new Wix Studio (**odeditor**) theme.

The only theme-dependent parts are the WDS components inside it that use
`skin="premium"`:

| Element | Default theme | odeditor theme |
| --- | --- | --- |
| "LIMITED-TIME SALE" `Badge skin="premium"` | purple | blue |
| Countdown digits `Text skin="premium"` | purple | blue |
| "Get the deal" `Button`/`TextButton skin="premium"` | purple | blue |

Both read fine against the violet banner. **Leave `skin="premium"` as is** — it
adopts whatever the host app's premium colour is. You do **not** need the odeditor
migration to use this banner, and you should not add any odeditor-only code.

---

## What you need in the app already

- `@wix/app-management` — `appPlans.listAppPlansByAppId`.
- `@wix/essentials` — `auth.elevate` and (for the panel route) `httpClient`.
- An **`APP_ID`** constant (your app's GUID).
- An **upgrade URL** for the CTA. Most PURPLE apps already return one from
  `/api/check-plan` (`upgradeUrl`); use whatever you have. Format is
  `https://www.wix.com/apps/upgrade/{APP_ID}?appInstanceId={instanceId}`.
- The app's own **owner guard** for API routes (`assertMerchant`, a
  `getTokenInfo().subjectType === 'USER'` check — see *Owner routes need a USER
  check*) and a JSON-`Response` helper. The route below uses map-store-locator's
  `assertMerchant` / `handleError` / `customJson`; swap in your app's equivalents.

No new npm packages, no new scopes, no Supabase, no data collection.

---

## File 1 — `src/shared/sale.ts`

Pure logic: read the Dev Center sale off a `listAppPlansByAppId` response. The
types are **exported** here so nothing depends on ambient globals (map-store-locator
happens to declare `AppSale`/`SaleCycle` in its `dashboard/types.d.ts` instead —
either works; if you keep them global, drop the two `export`s and the imports).

```ts
// src/shared/sale.ts

export type SaleCycle = 'MONTH' | 'YEAR';

/** A Dev Center sale as it reaches this app's plan prices — the largest live
 *  discount across plans and cycles. Computed by `readSale`. */
export interface AppSale {
  saleId: string;
  saleType: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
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
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function priceCycle(price: Record<string, unknown>): SaleCycle | null {
  const cycle = (price.billingCycle as Record<string, unknown> | undefined) ?? {};
  const duration = (cycle.cycleDuration as Record<string, unknown> | undefined) ?? {};
  const unit = String(duration.unit ?? '').toUpperCase();
  return unit === 'MONTH' || unit === 'YEAR' ? unit : null;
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
  return String(symbol ?? '$').replace(/&#(\d+);/g, (_, code) =>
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
      const planName = String(plan.name ?? plan.vendorId ?? '');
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
        const type = String(discount.type ?? '');
        if (type !== 'PERCENTAGE' && type !== 'FIXED_AMOUNT') continue;
        const amount = Number(discount.amount);
        if (!Number.isFinite(amount) || amount <= 0) continue;
        const source = (discount.saleOptions ?? discount.saleSource ?? null) as Record<
          string,
          unknown
        > | null;
        const sourceType = String(discount.sourceType ?? '');
        if (!source && sourceType !== 'SALE') continue;
        found.push({
          saleId: String(source?.saleId ?? ''),
          saleType: String(source?.saleType ?? ''),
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
  const percent = live.filter((s) => s.discountType === 'PERCENTAGE');
  const fixed = live.filter((s) => s.discountType === 'FIXED_AMOUNT');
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
```

> **Why read from prices, not a Sales API?** Wix has no public "get my sale"
> endpoint. It attaches the sale's discount to each **price** that it touches
> (`price.discount` with `type`, `amount`, and a `saleOptions`/`saleSource` object
> carrying `saleId`, `saleType`, `startDate`, `endDate`). `readSale` reassembles
> those scattered per-price discounts into one offer: the largest, which plans it
> covers, and whether only one billing cycle is on sale.

---

## File 2 — `src/shared/sale-banner.tsx`

The component. Two layouts: the full dashboard banner and a `compact` strip for the
editor panel. Strings are inlined in English with a fixed `en-US` locale (the Canva
original used react-intl; drop it unless your app already has i18n).

**Change `DISMISSED_KEY`** to your app's own prefix so a dismissal in one app does
not hide the banner in another (they share nothing, but the key reads cleaner).

```tsx
// src/shared/sale-banner.tsx
import { useEffect, useState, type FC } from 'react';
import { Badge, Box, Button, Heading, IconButton, Text, TextButton } from '@wix/design-system';
import { DismissSmall, PremiumFilled, TimerSmall } from '@wix/wix-ui-icons-common';
import { isSaleLive, type AppSale, type SaleCycle } from './sale';

const LOCALE = 'en-US';
const DISMISSED_KEY = 'myapp_sale_dismissed'; // ← change per app
// setTimeout overflows past ~24.8 days and would fire at once.
const MAX_TIMER_MS = 2_147_000_000;

type TimeUnit = 'day' | 'hour' | 'minute' | 'second';

function unitLabel(unit: TimeUnit): string {
  try {
    const parts = new Intl.NumberFormat(LOCALE, {
      style: 'unit',
      unit,
      unitDisplay: 'narrow',
    }).formatToParts(0);
    return parts.find((p) => p.type === 'unit')?.value.trim() || unit[0];
  } catch {
    return unit[0];
  }
}

function splitRemaining(ms: number): [TimeUnit, number][] {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    ['day', Math.floor(total / 86_400)],
    ['hour', Math.floor((total % 86_400) / 3600)],
    ['minute', Math.floor((total % 3600) / 60)],
    ['second', total % 60],
  ];
}

const SALE_NAME: Record<string, string> = {
  BLACK_FRIDAY: 'Black Friday sale',
  CYBER_MONDAY: 'Cyber Monday sale',
  NOVEMBER_SALE: 'November sale',
};

function saleName(saleType: string): string {
  return SALE_NAME[saleType] ?? 'Limited-time sale';
}

/** The big headline: "Save 30% on any paid plan", shaped by what the sale touches. */
function offerText(discount: string, varies: boolean, everyPlan: boolean, plans: string, cycle: SaleCycle | null): string {
  const upto = varies ? 'up to ' : '';
  const cycleWord = cycle === 'YEAR' ? 'yearly' : 'monthly';
  if (cycle) {
    return everyPlan
      ? `Save ${upto}${discount} on ${cycleWord} plans`
      : `Save ${upto}${discount} on ${plans} (${cycleWord})`;
  }
  return everyPlan
    ? varies
      ? `Save up to ${discount} on paid plans`
      : `Save ${discount} on any paid plan`
    : `Save ${upto}${discount} on ${plans}`;
}

function saleKey(sale: AppSale): string {
  return sale.saleId || `${sale.saleType}:${sale.endsAt}`;
}

function readDismissed(): string {
  try {
    return localStorage.getItem(DISMISSED_KEY) ?? '';
  } catch {
    return '';
  }
}

/** Exclusive end date, shown as a local calendar day. */
function lastSaleDay(endsAt: string): Date {
  const last = new Date(Date.parse(endsAt) - 1);
  return new Date(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
}

function formatAmount(sale: AppSale, currencySymbol: string): string {
  const value = Number.isInteger(sale.amount) ? String(sale.amount) : sale.amount.toFixed(2);
  return sale.discountType === 'PERCENTAGE' ? `${value}%` : `${currencySymbol}${value}`;
}

interface SaleBannerProps {
  sale: AppSale | null;
  currencySymbol?: string;
  upgradeUrl: string;
  /** Stacked layout for the narrow editor settings panel. */
  compact?: boolean;
}

export const SaleBanner: FC<SaleBannerProps> = ({
  sale,
  currencySymbol = '$',
  upgradeUrl,
  compact = false,
}) => {
  const [now, setNow] = useState(() => Date.now());
  const [dismissed, setDismissed] = useState(readDismissed);

  useEffect(() => {
    if (!sale) return;
    const bounds = [sale.startsAt, sale.endsAt]
      .map((iso) => (iso ? Date.parse(iso) - Date.now() : NaN))
      .filter((ms) => ms > 0);
    if (bounds.length === 0) return;
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(Math.min(...bounds) + 500, MAX_TIMER_MS),
    );
    return () => window.clearTimeout(timer);
  }, [sale, now]);

  const endMs = sale?.endsAt ? Date.parse(sale.endsAt) : NaN;
  const ticking = Number.isFinite(endMs) && endMs - now > 0;
  useEffect(() => {
    if (!ticking) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [ticking]);

  if (!isSaleLive(sale, now) || dismissed === saleKey(sale)) return null;

  const name = saleName(sale.saleType);
  const discount = formatAmount(sale, currencySymbol);
  const headline = sale.varies ? `${name}: up to ${discount} off` : `${name}: ${discount} off`;
  const everyPlan = sale.allPlans || sale.planNames.length === 0;
  const plans = new Intl.ListFormat(LOCALE, { type: 'conjunction' }).format(sale.planNames);
  const offer = offerText(discount, sale.varies, everyPlan, plans, sale.cycle);
  const lastDay = sale.endsAt ? lastSaleDay(sale.endsAt) : null;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const daysUntilEnd = lastDay ? Math.round((lastDay.getTime() - today.getTime()) / 86_400_000) : -1;
  const endsToday = daysUntilEnd === 0;
  const body = lastDay
    ? endsToday
      ? 'Upgrade now to lock in the discount. Offer ends today.'
      : `Upgrade now to lock in the discount. Offer ends ${lastDay.toLocaleDateString(LOCALE, {
          dateStyle: 'medium',
        })}.`
    : 'Upgrade now to lock in the discount.';

  const dismiss = () => {
    const key = saleKey(sale);
    try {
      localStorage.setItem(DISMISSED_KEY, key);
    } catch {
      /* storage blocked */
    }
    setDismissed(key);
  };

  const remaining = ticking
    ? splitRemaining(endMs - now).filter(([unit, value]) => unit !== 'day' || value > 0)
    : [];

  if (compact) {
    const countdown = remaining
      .slice(0, 2)
      .map(([unit, value]) => `${value}${unitLabel(unit)}`)
      .join(' ');
    return (
      <div
        role="region"
        aria-label={headline}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          padding: '8px 22px 8px 10px',
          borderRadius: 8,
          background: 'linear-gradient(100deg, #EDE9FE 0%, #FCE7F3 100%)',
          border: '1px solid #DDD6FE',
          overflow: 'visible',
        }}
      >
        <div
          aria-hidden
          style={{
            flex: '0 0 auto',
            display: 'grid',
            placeItems: 'center',
            marginLeft: -6,
            padding: '4px 8px',
            borderRadius: 8,
            background: '#fff',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 6px rgba(124,58,237,0.16), inset 0 0 0 1px #DDD6FE',
            transform: 'rotate(-8deg)',
          }}
        >
          <Heading size="small" as="span">
            <span style={{ color: '#7C3AED', whiteSpace: 'nowrap' }}>-{discount}</span>
          </Heading>
        </div>
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <Text size="tiny" weight="bold" ellipsis>
            {offer}
          </Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            {countdown ? (
              <Text size="tiny" secondary>
                {countdown}
              </Text>
            ) : null}
            <TextButton
              size="tiny"
              skin="premium"
              as="a"
              href={upgradeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get the deal
            </TextButton>
          </div>
        </div>
        <div style={{ position: 'absolute', top: 2, right: 0 }}>
          <IconButton
            size="tiny"
            skin="standard"
            priority="tertiary"
            ariaLabel="Dismiss"
            onClick={dismiss}
          >
            <DismissSmall />
          </IconButton>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={headline}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        padding: '18px 52px 18px 18px',
        borderRadius: 12,
        background: 'linear-gradient(100deg, #EDE9FE 0%, #F5F3FF 45%, #FCE7F3 100%)',
        border: '1px solid #C4B5FD',
        boxShadow: '0 4px 14px rgba(124,58,237,0.10)',
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          right: 150,
          top: -60,
          width: 160,
          height: 160,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192,132,252,0.28) 0%, rgba(192,132,252,0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: 80,
          bottom: -70,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244,114,182,0.18) 0%, rgba(244,114,182,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        aria-hidden
        style={{
          position: 'relative',
          flex: '0 0 auto',
          display: 'grid',
          placeItems: 'center',
          minWidth: 92,
          padding: '10px 14px',
          borderRadius: 12,
          background: '#fff',
          boxShadow: '0 2px 8px rgba(124,58,237,0.16), inset 0 0 0 1px #DDD6FE',
          transform: 'rotate(-3deg)',
        }}
      >
        <Heading size="large" as="span">
          <span style={{ color: '#7C3AED' }}>-{discount}</span>
        </Heading>
      </div>

      <Box direction="vertical" gap="6px" flex="1" minWidth={0} style={{ position: 'relative' }}>
        <Box direction="horizontal" gap="8px" verticalAlign="middle">
          <Badge size="small" skin="premium" uppercase>
            {name}
          </Badge>
          {remaining.length > 0 ? (
            <div
              role="timer"
              style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#7C3AED' }}
            >
              <TimerSmall />
              {remaining.map(([unit, value]) => (
                <span
                  key={unit}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'baseline',
                    gap: 1,
                    padding: '1px 6px',
                    borderRadius: 6,
                    background: '#fff',
                    boxShadow: 'inset 0 0 0 1px #DDD6FE',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  <Text size="small" weight="bold" skin="premium">
                    {String(value).padStart(2, '0')}
                  </Text>
                  <Text size="tiny" secondary>
                    {unitLabel(unit)}
                  </Text>
                </span>
              ))}
            </div>
          ) : null}
        </Box>
        <Heading size="small" as="h3">
          {offer}
        </Heading>
        <Text size="small" secondary>
          {body}
        </Text>
      </Box>

      <div style={{ position: 'relative', flex: '0 0 auto' }}>
        <Button
          size="medium"
          skin="premium"
          prefixIcon={<PremiumFilled />}
          as="a"
          href={upgradeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get the deal
        </Button>
      </div>
      <div style={{ position: 'absolute', top: 8, right: 8 }}>
        <IconButton
          size="tiny"
          skin="standard"
          priority="tertiary"
          ariaLabel="Dismiss"
          onClick={dismiss}
        >
          <DismissSmall />
        </IconButton>
      </div>
    </div>
  );
};
```

### Notes on the look

- The violet palette (`#EDE9FE`/`#FCE7F3`/`#F5F3FF` gradient, `#C4B5FD`/`#DDD6FE`
  borders, `#7C3AED` sticker, the two radial blobs) is the sale's **own identity** —
  keep it fixed across apps and across themes.
- The `-{discount}` sticker is the **one tilt** PURPLE apps allow (Tony: no tilted
  cards anywhere else).
- The dismiss × is `priority="tertiary"` on purpose — it belongs to the sale's
  palette, so an odeditor "every button is black" sweep must **leave it alone**.

---

## File 3 — `src/pages/api/sale.ts` (for the editor panel)

The dashboard can read the sale off the plan list it already fetches (next
section). The **editor panel** has no such fetch, so it reads the sale from a tiny
owner-gated route. Adapt `assertMerchant` / `handleError` / `customJson` to your
app's helpers.

```ts
// src/pages/api/sale.ts
import type { APIRoute } from 'astro';
import { auth } from '@wix/essentials';
import { appPlans } from '@wix/app-management';
import { assertMerchant } from '../../server/identity';       // your owner guard
import { handleError } from '../../server/route-helpers';     // your error → Response
import { customJson } from '../../utils/customJson';          // your JSON Response helper
import { APP_ID } from '../../constants';
import { readSale, decodeCurrencySymbol } from '../../shared/sale';

export const GET: APIRoute = async () => {
  try {
    await assertMerchant();
    const result: any = await auth.elevate(appPlans.listAppPlansByAppId)([APP_ID]);
    return customJson({
      sale: readSale(result?.appPlans ?? []),
      currencySymbol: decodeCurrencySymbol(result?.currencySymbol),
    });
  } catch (error) {
    return handleError(error);
  }
};
```

> **Security:** gate this with your owner check. Pricing/sale data is owner-facing,
> and `auth.elevate` skips the caller's own permissions (see *Owner routes need a
> USER check*). If the panel calls this cross-origin in your setup, add CORS +
> `OPTIONS` the way your other widget-facing routes do.

---

## Wiring A — the dashboard (full banner)

### 1. Get the sale into the page

If the dashboard already fetches plan pricing for a Plan & Upgrade tab (most PURPLE
apps do, via `appPlans.listAppPlansByAppId`), read the sale from that **same
response** — no extra round trip. Add `sale` and `currencySymbol` to it:

```ts
// in your plan-pricing action
import { readSale, decodeCurrencySymbol } from '../../.../shared/sale';

export const fetchPlanPricing = () =>
  appPlans
    .listAppPlansByAppId([APP_ID])
    .then((result: any) => ({
      plans: result?.appPlans?.[0]?.plans ?? [],
      currency: result?.currency ?? 'USD',
      currencySymbol: decodeCurrencySymbol(result?.currencySymbol),
      // The sale is read from the SAME response — no second round trip.
      sale: readSale(result?.appPlans ?? []),
    }))
    .catch(() => ({ plans: [], currency: 'USD', currencySymbol: '$', sale: null }));
```

If your dashboard does **not** already fetch plans, just call `/api/sale`
(from File 3) and use `{ sale, currencySymbol }`.

### 2. Render it between the header and the tabs

```tsx
import { SaleBanner } from '../../shared/sale-banner';

// one flag for visibility, reused to suppress the free-trial banner (step 3)
const saleBannerShown =
  onboarding === false &&            // not during first-run onboarding
  planReady &&                       // plan loaded
  plan.tier !== 'CORE' &&            // hide on the TOP paid tier (adapt the name)
  !!upgradeUrl &&                    // CTA needs a target
  !!planPricing?.sale;               // a real sale is live

// inside <Page.Content>, as the FIRST child, before <Tabs>:
{saleBannerShown ? (
  <div style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', paddingBottom: 24 }}>
    <SaleBanner
      sale={planPricing.sale}
      currencySymbol={planPricing.currencySymbol}
      upgradeUrl={upgradeUrl}
    />
  </div>
) : null}
```

### 3. Don't double up the upgrade nudge

If the dashboard also shows an amber **free-trial banner**, hide it while the sale
banner is up — one upgrade nudge at a time:

```tsx
{onboarding === false && planReady && plan.freeTrialAvailable && upgradeUrl && !saleBannerShown && (
  <FreeTrialBanner onStart={() => window.open(upgradeUrl, '_blank')} />
)}
```

---

## Wiring B — the editor panel (compact banner)

Fetch `/api/sale` on mount (its own request, so a failure never blocks the plan the
rest of the panel needs), and render the compact strip at the top:

```tsx
import { SaleBanner } from '../../../.../shared/sale-banner';
import type { AppSale } from '../../../.../shared/sale';

const [sale, setSale] = useState<{ sale: AppSale | null; currencySymbol: string } | null>(null);

useEffect(() => {
  httpClient
    .fetchWithAuth('/api/sale')
    .then((res) => res.json())
    .then((info: { sale: AppSale | null; currencySymbol: string }) => setSale(info))
    .catch(() => undefined);
}, []);

// at the very top of the panel body, above the tabs/controls:
{plan != null && sale?.sale && plan.tier !== 'CORE' && plan.upgradeUrl ? (
  <div style={{ padding: '12px 18px 0' }}>
    <SaleBanner
      compact
      sale={sale.sale}
      currencySymbol={sale.currencySymbol}
      upgradeUrl={plan.upgradeUrl}
    />
  </div>
) : null}
```

The panel's plan object needs `tier` and `upgradeUrl` (both come from
`/api/check-plan` in most apps; add `tier` to the panel's local plan type if it
isn't there yet).

---

## When the banner shows — the gating rules

It renders only when **all** hold:

1. **A sale is live** — `readSale` found a discounted paid price whose `endsAt` is
   in the future (or has no end). No sale → `null` → nothing renders.
2. **Not the top paid tier** — a merchant already on your highest plan has nothing
   to buy. Adapt `plan.tier !== 'CORE'` to your tier names (Canva uses
   `!packageName.includes('unlimited')`).
3. **An `upgradeUrl` exists** — the CTA needs somewhere to go.
4. **Not dismissed** — the merchant closed *this* sale (keyed by `saleId`, so the
   next sale shows again). Stored in `localStorage`; survives reloads, per browser.
5. **Not during onboarding** (dashboard only).

The countdown ticks every second while the sale runs and stops itself at the end
bound; a `setTimeout` also re-checks at the exact start/end instants so the banner
appears/disappears without a reload.

---

## Trigger a sale to see it

1. **Dev Center → your app → Pricing → Sales** (or "Promotions"). Create a sale on
   one or more paid plans with a percentage or fixed discount and an end date.
2. It reaches the app through the plan prices within a few minutes. No release is
   needed — `listAppPlansByAppId` returns the live discount.
3. An **unpublished** app returns no plans at all, so you can't see a real sale
   until the app is listed. Use the mock below meanwhile.

### Local / headless test with a mocked sale

`readSale` and the banner are pure; render `SaleBanner` directly with a fake
`AppSale`:

```tsx
const end = new Date(Date.now() + 3 * 86400000 + 5 * 3600000).toISOString();
const sale: AppSale = {
  saleId: 'test', saleType: 'NOVEMBER_SALE', discountType: 'PERCENTAGE',
  amount: 40, varies: false, planNames: [], allPlans: true, cycle: null,
  startsAt: '', endsAt: end,
};
<SaleBanner sale={sale} currencySymbol="$" upgradeUrl="https://example.com" />
```

Expect: a tilted `-40%`, a "LIMITED-TIME SALE" badge, a `02d 10h 44m 24s`
countdown, "Save 40% on any paid plan", "Offer ends <date>.", and a "Get the deal"
button. Set `allPlans:false, planNames:['Light']` to see "Save 40% on Light";
`cycle:'YEAR'` to see "on yearly plans"; `varies:true` to see "up to 40%".

---

## Customising per app

| Change | Where |
| --- | --- |
| Dismissal key | `DISMISSED_KEY` in `sale-banner.tsx` (use your app's prefix) |
| Named sales (Black Friday etc.) | `SALE_NAME` map — the key is Wix's `saleType` |
| Language / date format | `LOCALE`, or reinstate react-intl if the app has it |
| Top-tier name | the `tier !== 'CORE'` checks in both wirings |
| Palette | the hex in `sale-banner.tsx` — but keep it consistent across apps so the sale reads as one campaign |

---

## Checklist

- [ ] `src/shared/sale.ts` added.
- [ ] `src/shared/sale-banner.tsx` added; `DISMISSED_KEY` set to this app.
- [ ] `src/pages/api/sale.ts` added, gated by the app's owner check.
- [ ] Dashboard: `sale` + `currencySymbol` added to the plan fetch (or `/api/sale`
      called); full banner rendered before the tabs; free-trial banner suppressed
      while it shows.
- [ ] Panel: `/api/sale` fetched; compact banner rendered at the top.
- [ ] `npm run typecheck` and `npm run build` clean.
- [ ] Verified with a mocked sale, and (once listed) with a real Dev Center sale.
- [ ] Works unchanged on both the default and odeditor themes — nothing gated on
      Wix Studio.
```
