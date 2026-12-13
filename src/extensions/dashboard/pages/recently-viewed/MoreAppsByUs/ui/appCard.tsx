import { useRef, useState, type FC, type PointerEvent } from "react";
import { Button, Text } from "@wix/design-system";
import {
  appMonogram,
  appTileGradient,
  type CrossSellApp,
} from "../more-apps-catalog";
import { MORE_APPS_ICONS } from "../more-apps-icons";
import { trackMoreAppClick } from "../track-more-app";
import "./more-apps-tile.css";

const ICON_SIZE = 64;
const APP_MARKET_BASE = "https://www.wix.com/app-market";
const APP_MARKET_QUERY =
  "referral=developer&referralTag=purple&referralSectionName=developer-page";

const appHref = (id: string) => `${APP_MARKET_BASE}/${id}?${APP_MARKET_QUERY}`;

const MAX_TILT = 14;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// The app logo with the same 3D pointer-tilt + shine as the PURPLE badge.
// Falls back to a gradient monogram tile when the icon is missing or fails.
const AppTile: FC<{ app: CrossSellApp }> = ({ app }) => {
  const iconUrl = MORE_APPS_ICONS[app.id];
  const [failed, setFailed] = useState(false);
  const showIcon = !!iconUrl && !failed;
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    pointerRef.current = { x: event.clientX, y: event.clientY };
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const el = wrapRef.current;
      const pt = pointerRef.current;
      if (!el || !pt) return;
      const r = el.getBoundingClientRect();
      const px = (pt.x - r.left) / r.width;
      const py = (pt.y - r.top) / r.height;
      el.classList.add("is-tilting");
      el.style.setProperty("--badge-rx", `${((0.5 - py) * 2 * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty("--badge-ry", `${((px - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
    });
  };

  const onPointerLeave = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    pointerRef.current = null;
    const el = wrapRef.current;
    if (!el) return;
    el.classList.remove("is-tilting");
    el.style.setProperty("--badge-rx", "0deg");
    el.style.setProperty("--badge-ry", "0deg");
  };

  return (
    <div
      ref={wrapRef}
      className="more-apps-logo"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {showIcon ? (
        <img
          className="more-apps-logo-img"
          src={iconUrl}
          alt=""
          width={ICON_SIZE}
          height={ICON_SIZE}
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="more-apps-logo-fallback"
          aria-hidden
          style={{ background: appTileGradient(app.id) }}
        >
          {appMonogram(app.name)}
        </div>
      )}
    </div>
  );
};

// A single cross-sell app cell: tilting logo, name + description, and a tracked
// "Get App" button that opens the App Market listing.
export const AppCard: FC<{ app: CrossSellApp }> = ({ app }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        minWidth: 0,
        padding: "16px 12px",
        borderRadius: 12,
        textAlign: "center",
        background: hovered ? "#F8F9FB" : "transparent",
        transition: "background 120ms ease",
      }}
    >
      <AppTile app={app} />
      <div style={{ minWidth: 0, width: "100%" }}>
        <Text size="small" weight="bold" ellipsis>
          {app.name}
        </Text>
        <Text size="tiny" secondary ellipsis>
          {app.description}
        </Text>
      </div>
      <Button
        size="tiny"
        skin="dark"
        priority="secondary"
        as="a"
        href={appHref(app.id)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          void trackMoreAppClick(app.name);
        }}
      >
        Get App
      </Button>
    </div>
  );
};
