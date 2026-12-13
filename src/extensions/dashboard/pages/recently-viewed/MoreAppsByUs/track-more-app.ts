import { httpClient } from "@wix/essentials";

// Fire-and-forget click tracking for the "More apps by us" card. Records which
// cross-sell app (or the "Explore more" link) the merchant clicked, tagged with
// this app as the source. Never blocks the App Market navigation.
export async function trackMoreAppClick(appName: string): Promise<void> {
  try {
    await httpClient.fetchWithAuth("/api/track-more-app", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appName, sourceApp: "Recently Viewed Products" }),
    });
  } catch {
    /* non-critical — don't block the App Market navigation */
  }
}
