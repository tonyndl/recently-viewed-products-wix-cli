import type { APIRoute } from "astro";
import { appInstances } from "@wix/app-management";
import { auth } from "@wix/essentials";
import {
  EXPLORE_MORE_APP_NAME,
  SOURCE_APP_NAME,
  incrementMoreAppClick,
  recordMoreAppClickEvent,
} from "../../backend/_shared/track-more-app";

const elevatedGetAppInstance = auth.elevate(appInstances.getAppInstance);

async function resolveClickIdentity(): Promise<{
  siteId: string | null;
  ownerEmail: string | null;
  instanceId: string | null;
}> {
  try {
    const { instance, site } = (await elevatedGetAppInstance()) as {
      instance?: { instanceId?: string };
      site?: { siteId?: string; ownerInfo?: { email?: string } };
    };
    return {
      siteId: site?.siteId ?? null,
      ownerEmail: site?.ownerInfo?.email ?? null,
      instanceId: instance?.instanceId ?? null,
    };
  } catch (err) {
    console.warn("[track-more-app] could not resolve identity", err);
    return { siteId: null, ownerEmail: null, instanceId: null };
  }
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export const OPTIONS: APIRoute = async () =>
  new Response(null, { status: 204, headers: CORS_HEADERS });

export const POST: APIRoute = async ({ request }): Promise<Response> => {
  try {
    let appName = "";
    let sourceApp = SOURCE_APP_NAME;
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.appName === "string") appName = body.appName;
      if (typeof body.sourceApp === "string" && body.sourceApp.trim()) {
        sourceApp = body.sourceApp.trim();
      }
    } catch {
      /* empty body is treated as Explore more */
    }

    const name = appName.trim() || EXPLORE_MORE_APP_NAME;
    await incrementMoreAppClick(name, sourceApp);
    const identity = await resolveClickIdentity();
    await recordMoreAppClickEvent({
      sourceApp,
      appName: name,
      siteId: identity.siteId,
      ownerEmail: identity.ownerEmail,
      instanceId: identity.instanceId,
    });

    return new Response(
      JSON.stringify({ success: true, appName: name, sourceApp }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      },
    );
  } catch (err) {
    console.error("[track-more-app] failed:", err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      },
    );
  }
};
