import type { CSSProperties } from "react";
import { THEME, SURFACE_RADIUS } from "../../../../../../../constants";

// The active (current) plan card gets the premium ring, so it matches the
// premium buttons beside it; others get the plain warm border. Page-level card,
// so the theme's 16px radius (Step 4/6).
export const getCardStyle = (isActivePlan: boolean): CSSProperties => ({
  border: isActivePlan
    ? `2px solid ${THEME.premium}`
    : `1px solid ${THEME.border}`,
  background: THEME.surface,
  borderRadius: SURFACE_RADIUS,
  padding: "20px",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
});

export const styles = {
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  } as CSSProperties,
  priceRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
  } as CSSProperties,
  featureList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1,
  } as CSSProperties,
  featureRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  } as CSSProperties,
  circleCheck: {
    color: THEME.wixBlue,
    fontSize: "14px",
    fontWeight: 700,
    flexShrink: 0,
    lineHeight: 1,
  } as CSSProperties,
};
