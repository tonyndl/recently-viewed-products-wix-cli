import type { CSSProperties } from "react";
import { THEME, GRADIENT, SURFACE_RADIUS } from "../../../../../../../constants";

// Prominent "Your Plan" card: a soft premium panel with the plan status on the
// left and the Premium benefit checklist on the right. Premium is the theme's
// blue now (odeditor), so the crown and checks match the premium buttons.
export const styles = {
  card: {
    display: "flex",
    gap: "24px",
    alignItems: "stretch",
    height: "100%",
    boxSizing: "border-box",
    padding: "24px",
    borderRadius: SURFACE_RADIUS,
    background: GRADIENT.premiumWash,
    border: `1px solid ${THEME.premiumBorder}`,
  } as CSSProperties,
  left: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    minWidth: "150px",
    textAlign: "center",
  } as CSSProperties,
  crown: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: THEME.premium,
    color: THEME.surface,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(47,93,255,0.35)",
  } as CSSProperties,
  divider: {
    width: "1px",
    alignSelf: "stretch",
    background: THEME.premiumBorder,
  } as CSSProperties,
  benefits: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "11px",
  } as CSSProperties,
  benefitRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  } as CSSProperties,
  check: {
    flexShrink: 0,
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    background: THEME.premium,
    color: THEME.surface,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  } as CSSProperties,
} as const;
