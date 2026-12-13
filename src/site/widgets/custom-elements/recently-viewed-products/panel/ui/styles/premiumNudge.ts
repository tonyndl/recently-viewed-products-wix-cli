import type { CSSProperties } from "react";
import { THEME, GRADIENT } from "../../../../../../../constants";

export const styles = {
  banner: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 12px",
    borderRadius: "8px",
    background: GRADIENT.blueWash,
    border: `1px solid ${THEME.premiumBorder}`,
  } as CSSProperties,
  badge: {
    flexShrink: 0,
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    background: THEME.premium,
    boxShadow: "0 3px 10px rgba(47, 93, 255, 0.4)",
  } as CSSProperties,
  copy: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "1px",
  } as CSSProperties,
};
