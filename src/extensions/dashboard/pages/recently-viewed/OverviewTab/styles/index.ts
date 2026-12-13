import type { CSSProperties } from "react";
import { THEME } from "../../../../../../constants";

export const styles = {
  stepRow: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  } as CSSProperties,
  // A filled number badge (white number on a solid disc): Wix draws these dark,
  // not in the accent blue (Step 7a).
  stepNumber: {
    flexShrink: 0,
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: THEME.ink,
    color: THEME.surface,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: 600,
  } as CSSProperties,
} as const;
