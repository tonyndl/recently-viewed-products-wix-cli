import { appInstances } from "@wix/app-management";
import { getSupabase } from "../../../../backend/_shared/supabase-client";

export default appInstances.onAppInstanceRemoved(async (event) => {
  try {
    const instanceId = event.metadata?.instanceId;

    if (!instanceId) {
      console.warn("[app-removed] no instanceId in event");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      console.warn("[app-removed] failed: Supabase not configured");
      return;
    }

    await supabase
      .from("app_installations")
      .update({
        is_active: false,
        removed_at: new Date().toISOString(),
      })
      .eq("instance_id", instanceId);

    console.log("[app-removed] tracked:", instanceId);
  } catch (error) {
    console.error("[app-removed] failed:", error);
  }
});
