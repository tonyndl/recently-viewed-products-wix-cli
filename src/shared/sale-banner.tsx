// src/shared/sale-banner.tsx
import { useEffect, useState, type FC } from "react";
import { Badge, Box, Button, Heading, IconButton, Text, TextButton } from "@wix/design-system";
import { DismissSmall, PremiumFilled, TimerSmall } from "@wix/wix-ui-icons-common";
import { isSaleLive, type AppSale, type SaleCycle } from "./sale";

const LOCALE = "en-US";
const DISMISSED_KEY = "recently_viewed_sale_dismissed"; // ← per-app prefix
// setTimeout overflows past ~24.8 days and would fire at once.
const MAX_TIMER_MS = 2_147_000_000;

type TimeUnit = "day" | "hour" | "minute" | "second";

function unitLabel(unit: TimeUnit): string {
  try {
    const parts = new Intl.NumberFormat(LOCALE, {
      style: "unit",
      unit,
      unitDisplay: "narrow",
    }).formatToParts(0);
    return parts.find((p) => p.type === "unit")?.value.trim() || unit[0];
  } catch {
    return unit[0];
  }
}

function splitRemaining(ms: number): [TimeUnit, number][] {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    ["day", Math.floor(total / 86_400)],
    ["hour", Math.floor((total % 86_400) / 3600)],
    ["minute", Math.floor((total % 3600) / 60)],
    ["second", total % 60],
  ];
}

const SALE_NAME: Record<string, string> = {
  BLACK_FRIDAY: "Black Friday sale",
  CYBER_MONDAY: "Cyber Monday sale",
  NOVEMBER_SALE: "November sale",
};

function saleName(saleType: string): string {
  return SALE_NAME[saleType] ?? "Limited-time sale";
}

/** The big headline: "Save 30% on any paid plan", shaped by what the sale touches. */
function offerText(
  discount: string,
  varies: boolean,
  everyPlan: boolean,
  plans: string,
  cycle: SaleCycle | null,
): string {
  const upto = varies ? "up to " : "";
  const cycleWord = cycle === "YEAR" ? "yearly" : "monthly";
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
    return localStorage.getItem(DISMISSED_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Exclusive end date, shown as a local calendar day. */
function lastSaleDay(endsAt: string): Date {
  const last = new Date(Date.parse(endsAt) - 1);
  return new Date(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
}

function formatAmount(sale: AppSale, currencySymbol: string): string {
  const value = Number.isInteger(sale.amount) ? String(sale.amount) : sale.amount.toFixed(2);
  return sale.discountType === "PERCENTAGE" ? `${value}%` : `${currencySymbol}${value}`;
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
  currencySymbol = "$",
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
  const plans = new Intl.ListFormat(LOCALE, { type: "conjunction" }).format(sale.planNames);
  const offer = offerText(discount, sale.varies, everyPlan, plans, sale.cycle);
  const lastDay = sale.endsAt ? lastSaleDay(sale.endsAt) : null;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const daysUntilEnd = lastDay ? Math.round((lastDay.getTime() - today.getTime()) / 86_400_000) : -1;
  const endsToday = daysUntilEnd === 0;
  const body = lastDay
    ? endsToday
      ? "Upgrade now to lock in the discount. Offer ends today."
      : `Upgrade now to lock in the discount. Offer ends ${lastDay.toLocaleDateString(LOCALE, {
          dateStyle: "medium",
        })}.`
    : "Upgrade now to lock in the discount.";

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
    ? splitRemaining(endMs - now).filter(([unit, value]) => unit !== "day" || value > 0)
    : [];

  if (compact) {
    const countdown = remaining
      .slice(0, 2)
      .map(([unit, value]) => `${value}${unitLabel(unit)}`)
      .join(" ");
    return (
      <div
        role="region"
        aria-label={headline}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 8,
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          padding: "8px 22px 8px 10px",
          borderRadius: 8,
          background: "linear-gradient(100deg, #EDE9FE 0%, #FCE7F3 100%)",
          border: "1px solid #DDD6FE",
          overflow: "visible",
        }}
      >
        <div
          aria-hidden
          style={{
            flex: "0 0 auto",
            display: "grid",
            placeItems: "center",
            marginLeft: -6,
            padding: "4px 8px",
            borderRadius: 8,
            background: "#fff",
            whiteSpace: "nowrap",
            boxShadow: "0 2px 6px rgba(124,58,237,0.16), inset 0 0 0 1px #DDD6FE",
            transform: "rotate(-8deg)",
          }}
        >
          <Heading size="small" as="span">
            <span style={{ color: "#7C3AED", whiteSpace: "nowrap" }}>-{discount}</span>
          </Heading>
        </div>
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>
          <Text size="tiny" weight="bold" ellipsis>
            {offer}
          </Text>
          <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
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
        <div style={{ position: "absolute", top: 2, right: 0 }}>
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
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        gap: 20,
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        padding: "18px 52px 18px 18px",
        borderRadius: 12,
        background: "linear-gradient(100deg, #EDE9FE 0%, #F5F3FF 45%, #FCE7F3 100%)",
        border: "1px solid #C4B5FD",
        boxShadow: "0 4px 14px rgba(124,58,237,0.10)",
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          right: 150,
          top: -60,
          width: 160,
          height: 160,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(192,132,252,0.28) 0%, rgba(192,132,252,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: 80,
          bottom: -70,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(244,114,182,0.18) 0%, rgba(244,114,182,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        aria-hidden
        style={{
          position: "relative",
          flex: "0 0 auto",
          display: "grid",
          placeItems: "center",
          minWidth: 92,
          padding: "10px 14px",
          borderRadius: 12,
          background: "#fff",
          boxShadow: "0 2px 8px rgba(124,58,237,0.16), inset 0 0 0 1px #DDD6FE",
          transform: "rotate(-3deg)",
        }}
      >
        <Heading size="large" as="span">
          <span style={{ color: "#7C3AED" }}>-{discount}</span>
        </Heading>
      </div>

      <Box direction="vertical" gap="6px" flex="1" minWidth={0} style={{ position: "relative" }}>
        <Box direction="horizontal" gap="8px" verticalAlign="middle">
          <Badge size="small" skin="premium" uppercase>
            {name}
          </Badge>
          {remaining.length > 0 ? (
            <div
              role="timer"
              style={{ display: "flex", alignItems: "center", gap: 4, color: "#7C3AED" }}
            >
              <TimerSmall />
              {remaining.map(([unit, value]) => (
                <span
                  key={unit}
                  style={{
                    display: "inline-flex",
                    alignItems: "baseline",
                    gap: 1,
                    padding: "1px 6px",
                    borderRadius: 6,
                    background: "#fff",
                    boxShadow: "inset 0 0 0 1px #DDD6FE",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Text size="small" weight="bold" skin="premium">
                    {String(value).padStart(2, "0")}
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

      <div style={{ position: "relative", flex: "0 0 auto" }}>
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
      <div style={{ position: "absolute", top: 8, right: 8 }}>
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
