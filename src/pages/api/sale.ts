import type { APIRoute } from "astro";
import { auth } from "@wix/essentials";
import { appPlans } from "@wix/app-management";
import { customJson } from "../../utils/customJson";
import { APP_ID } from "../../constants";
import { readSale, decodeCurrencySymbol } from "../../shared/sale";

// Reads the live Dev Center sale (if any) off this app's own plan prices, for the
// editor settings panel's compact sale banner. The dashboard reads the sale from
// the plan list it already fetches (see recently-viewed-actions.ts); the panel has
// no such fetch, so it calls this tiny route instead.
//
// Owner-gated: pricing/sale data is merchant-facing and `auth.elevate` skips the
// caller's own permissions, so we require a USER (site owner) token before
// elevating. A non-owner caller gets an empty sale — the banner simply never
// renders. Mirrors check-plan's pattern (fetched same-origin via fetchWithAuth,
// so no CORS is needed).
export const GET: APIRoute = async () => {
  try {
    const { subjectType } = await auth.getTokenInfo();
    if (subjectType !== "USER") {
      return customJson({ sale: null, currencySymbol: "$" }, { status: 403 });
    }
    const result = (await auth.elevate(appPlans.listAppPlansByAppId)([
      APP_ID,
    ])) as { appPlans?: unknown[]; currencySymbol?: unknown };
    return customJson({
      sale: readSale(result?.appPlans ?? []),
      currencySymbol: decodeCurrencySymbol(result?.currencySymbol),
    });
  } catch {
    return customJson({ sale: null, currencySymbol: "$" });
  }
};
