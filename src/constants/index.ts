// App-wide constants for the Recently Viewed Products app.

// The Wix App ID — taken from wix.config.json. Used for premium checks,
// upgrade URLs and review/rate links.
export const APP_ID = "cff08b9e-2702-40ed-ac02-1071ef5dabbd";

// Fallback upgrade URL when the App Market upgrade URL can't be resolved.
export const FALLBACK_UPGRADE_URL = `https://www.wix.com/apps/upgrade/${APP_ID}`;

// In-app review popup target.
export const REVIEW_URL = `https://www.wix.com/app-market/add-review/${APP_ID}`;

// Free-trial length, in days. Must match the value configured on the recurring
// plan in the Wix Dev Center → Pricing → Free Trial (Wix runs the actual trial;
// this is only used for in-app copy like "Start your 7-day free trial").
export const FREE_TRIAL_DAYS = 7;

// Slug of this app's dashboard page, taken from the live dashboard URL
// (manage.wix.com/dashboard/{metaSiteId}/{slug}). The slug is fixed per app —
// only the metaSiteId varies per site — so the help-url API route just prepends
// the current site's id. Used to deep-link the panel's "Need Help" button to the
// dashboard's How to Use tab.
export const DASHBOARD_APP_SLUG = "purple-recently-viewed-store-prod-pro";

// Shared Purple icon used by the "More apps by us" cards. (The footer watermark
// reuses the widget's canonical WATERMARK_LOGO/WATERMARK_URL instead, so it stays
// identical to the watermark shown on the live widget.)
export const PURPLE_LOGO_URL =
  "https://static.wixstatic.com/media/1fff64_8e60357c0b134468a6c6f4c7e4570de5~mv2.png";

// localStorage key the visitor's browsing history is stored under.
// Kept identical to the original Wix Blocks app for a seamless migration.
export const TRACKING_STORAGE_KEY = "pagesplugin";

// Maximum number of recently-viewed slugs we retain in localStorage.
export const MAX_TRACKED_SLUGS = 26;

/*
 * ─── The WDS theme: Wix's new Studio look ("odeditor") ─────────────────────
 *
 * Wix moved its dashboards to the odeditor theme (2026-10-27): an indigo blue
 * (#2F5DFF, was #116DFF), warm near-black ink, warm greys in place of the old
 * blue-tinted ones, 16px cards and 8px (not pill) buttons. The dashboard and
 * the Editor panel both import `styles-odeditor.global.css` instead of
 * `styles.global.css` — the same switch the Calendly and Canva apps made.
 *
 * Every value below is one of that theme's own primitives (named alongside),
 * so the app's hand-drawn surfaces sit next to the re-themed WDS components
 * without looking like the old system. Never hand-write a hex in a style file —
 * use a THEME key for the role.
 */

/** A page-level card: the theme's Card radius, so ours match WDS's own. */
export const SURFACE_RADIUS = "var(--wds-card-border-radius, 16px)";
/** A page-level card's lift: the theme's soft four-layer raise. */
export const SURFACE_SHADOW =
  "var(--wds-shadow-surface-raised, 0 1px 2px rgba(19,23,32,.05))";

export const THEME = {
  /**
   * Plan & payment surfaces: crowns, the plan ring, the price/benefit discs.
   * The theme's PREMIUM colour, which in odeditor is its blue — exactly what
   * WDS draws `skin="premium"` buttons and badges in. Blue, as the Calendly
   * app does it (Tony, 2026-10-28); purple is retired.
   */
  premium: "#2F5DFF", // blue-100 = --wds-color-fill-premium-primary
  premiumDark: "#1C3FE5", // blue-50 = premium hover
  premiumSoft: "#F5F7FF", // blue-600 = --wds-color-fill-surface-premium
  premiumBorder: "#D5DFFF", // blue-400 = --wds-color-border-premium-secondary
  premiumText: "#2F5DFF", // blue-100 = --wds-color-text-premium

  ink: "#151414", // black-100
  inkSoft: "#383838", // black-200: strong secondary text
  bodySecondary: "#525150", // black-300
  /** Tool icons and quiet glyphs. */
  tool: "#767574", // black-400
  faint: "#A8A6A5", // black-500
  border: "#E8E7E7", // black-600
  borderSubtle: "#F0EFEF", // black-700
  surface: "#FFFFFF",
  surfaceTint: "#F0EFEF", // black-700
  /** A barely-there panel inside a white card. */
  surfaceSoft: "#F8F6F6", // black-750

  /** The dashboard's accent: the theme's primary blue. Kept under its old
   *  name so every reference moves with it. */
  wixBlue: "#2F5DFF", // blue-100
  blueDeep: "#1C3FE5", // blue-50: hover / pressed
  blueSoft: "#EAEFFF", // blue-500
  blueWash: "#F5F7FF", // blue-600
  blueBorder: "#D5DFFF", // blue-400
  blueLine: "#ACBEFF", // blue-300
  blueText: "#1C3FE5", // blue-50
  success: "#4B916D", // green-100
} as const;

export const GRADIENT = {
  /** The non-plan accent: tiles, tabs, empty states. */
  blue: `linear-gradient(135deg, #597DFF 0%, ${THEME.wixBlue} 100%)`, // blue-200 → blue-100
  blueWash: `linear-gradient(135deg, ${THEME.blueWash} 0%, ${THEME.blueSoft} 100%)`,
  /** A soft premium panel: the plan card / chip paid state. */
  premiumWash: `linear-gradient(135deg, ${THEME.premiumSoft} 0%, ${THEME.blueSoft} 100%)`,
} as const;
