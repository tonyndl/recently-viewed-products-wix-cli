import { getSupabase } from "./supabase-client";

export const MORE_APPS_TRACKING_TABLE = "cli_tracking_more_apps";
export const MORE_APPS_CLICK_EVENTS_TABLE = "cli_tracking_more_app_clicks";
export const EXPLORE_MORE_APP_NAME = "Explore more";
export const SOURCE_APP_NAME = "Recently Viewed Products";

export async function incrementMoreAppClick(
  appName: string,
  sourceApp: string = SOURCE_APP_NAME,
): Promise<void> {
  const name = appName.trim();
  const source = sourceApp.trim() || SOURCE_APP_NAME;
  if (!name) return;

  const sb = getSupabase();
  if (!sb) {
    console.warn("[track-more-app] skipped: Supabase not configured");
    return;
  }
  const { error: rpcError } = await sb.rpc("increment_more_app_click", {
    p_source_app: source,
    p_app_name: name,
  });
  if (!rpcError) return;

  const { data } = await sb
    .from(MORE_APPS_TRACKING_TABLE)
    .select("click_count")
    .eq("source_app", source)
    .eq("app_name", name)
    .maybeSingle();

  if (data) {
    const { error } = await sb
      .from(MORE_APPS_TRACKING_TABLE)
      .update({
        click_count: (data.click_count ?? 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("source_app", source)
      .eq("app_name", name);
    if (error) throw error;
    return;
  }

  const { error } = await sb.from(MORE_APPS_TRACKING_TABLE).insert({
    source_app: source,
    app_name: name,
    click_count: 1,
    updated_at: new Date().toISOString(),
  });
  if (!error) return;

  if (!/source_app/i.test(error.message || "")) throw error;

  const { error: legacyRpcError } = await sb.rpc("increment_more_app_click", {
    p_app_name: name,
  });
  if (!legacyRpcError) return;

  const legacy = await sb
    .from(MORE_APPS_TRACKING_TABLE)
    .select("click_count")
    .eq("app_name", name)
    .maybeSingle();
  if (legacy.data) {
    const { error: updErr } = await sb
      .from(MORE_APPS_TRACKING_TABLE)
      .update({
        click_count: (legacy.data.click_count ?? 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("app_name", name);
    if (updErr) throw updErr;
    return;
  }
  const { error: insErr } = await sb.from(MORE_APPS_TRACKING_TABLE).insert({
    app_name: name,
    click_count: 1,
    updated_at: new Date().toISOString(),
  });
  if (insErr) throw insErr;
}

export async function recordMoreAppClickEvent(input: {
  sourceApp?: string;
  appName: string;
  siteId?: string | null;
  ownerEmail?: string | null;
  instanceId?: string | null;
}): Promise<void> {
  const appName = (input.appName || "").trim();
  const sourceApp = (input.sourceApp || SOURCE_APP_NAME).trim() || SOURCE_APP_NAME;
  if (!appName) return;

  const sb = getSupabase();
  if (!sb) {
    console.warn("[track-more-app] click event skipped: Supabase not configured");
    return;
  }
  let siteId = input.siteId || null;
  let ownerEmail = input.ownerEmail || null;
  const instanceId = input.instanceId || null;

  if (instanceId && (!siteId || !ownerEmail)) {
    const { data } = await sb
      .from("app_installations")
      .select("site_id, owner_email")
      .eq("instance_id", instanceId)
      .maybeSingle();
    if (data) {
      siteId = siteId || data.site_id || null;
      ownerEmail = ownerEmail || data.owner_email || null;
    }
  }

  const { error } = await sb.from(MORE_APPS_CLICK_EVENTS_TABLE).insert({
    source_app: sourceApp,
    app_name: appName,
    site_id: siteId,
    owner_email: ownerEmail,
    instance_id: instanceId,
    clicked_at: new Date().toISOString(),
  });
  if (error) {
    console.warn("[track-more-app] click event insert failed:", error.message);
  }
}
