import type { CSSProperties } from "react";

export const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 24px",
  } as CSSProperties,
  titleSection: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  } as CSSProperties,
  /** Calendly's slot: wide enough that both segments read as equals. */
  toggle: { minWidth: 240 } as CSSProperties,
};
