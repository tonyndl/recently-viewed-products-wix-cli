import type { CSSProperties } from "react";
import { THEME, SURFACE_RADIUS } from "../../../../../../constants";

export const styles = {
  card: {
    background: THEME.surface,
    border: `1px solid ${THEME.border}`,
    borderRadius: SURFACE_RADIUS,
    padding: "20px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  } as CSSProperties,
  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  } as CSSProperties,
  featuresRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    marginTop: "8px",
  } as CSSProperties,
  featureItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  } as CSSProperties,
  circleCheck: {
    color: THEME.wixBlue,
    fontSize: "14px",
    fontWeight: 700,
    flexShrink: 0,
    lineHeight: 1,
  } as CSSProperties,
};
