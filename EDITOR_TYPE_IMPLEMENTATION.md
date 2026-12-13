# Editor Type Tracking — Implementation Runbook

Records which Wix editor an installing site uses (Classic / Studio / Harmony / …) into
`app_installations.editor_type`, so installs can be segmented by editor.

Verified working on **Pipedrive**, 2026-08-19. Follow this to roll it out to the rest of the portfolio.

> **The one step everyone misses:** the app needs the **Read Site URLs** permission in the Dev Center
> (Step 5). Without it the code is silently correct and the column is silently `null` — there is no
> error anywhere except the app's runtime log. That step cost the whole debugging session on Pipedrive.

---

## How it works

`getAppInstance()` does **not** return the editor type. The site-scoped Editor URLs API does:
`editor.getEditorUrls()` → `{ urls: { editorType } }`, one of
`WIX_EDITOR | WIX_STUDIO | ODEDITOR | WIXEL | EDITORLESS | UNKNOWN`.

The resolver first scans the install event / instance / site payloads for an editor-type key (in case
Wix ever ships it there), then falls back to the API, then normalizes the raw enum to a friendly label.

---

## Step 1 — Dependency

```bash
npm install @wix/urls@^1.0.73
```

`@wix/editor` is unrelated — don't touch its version.

## Step 2 — Add the resolver

Create `src/backend/_shared/resolve-editor-type.ts`. Copy verbatim; it is identical in every project.

```ts
// Resolves which Wix editor the installing site uses.
//
// `getAppInstance()` does not return this. The site-scoped Editor URLs API
// does (WIX_EDITOR / WIX_STUDIO / ODEDITOR). The install event and instance
// payload are scanned too, in case Wix starts shipping the field there.
//
// Stored values match the Purple CMS List options: Classic, Studio, Harmony.

import { auth } from '@wix/essentials';
import { editor } from '@wix/urls';

const elevatedGetEditorUrls = auth.elevate(editor.getEditorUrls);

const EDITOR_TYPE_KEYS = new Set(['editortype', 'editor_type', 'htmleditortype']);

const LABEL_BY_RAW: Record<string, string> = {
  editor: 'Classic',
  wix_editor: 'Classic',
  classic: 'Classic',
  adi: 'ADI',
  editorx: 'Editor X',
  editor_x: 'Editor X',
  studio: 'Studio',
  wix_studio: 'Studio',
  studio_two: 'Studio',
  odeditor: 'Harmony',
  harmony: 'Harmony',
  vibe: 'Vibe',
  wixel: 'Wixel',
  editorless: 'Headless',
  headless: 'Headless',
};

export function normalizeEditorType(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const key = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return LABEL_BY_RAW[key] ?? raw.trim();
}

function findEditorType(value: unknown, depth = 0): string | null {
  if (!value || typeof value !== 'object' || depth > 3) return null;
  const rec = value as Record<string, unknown>;
  for (const [k, v] of Object.entries(rec)) {
    if (EDITOR_TYPE_KEYS.has(k.toLowerCase()) && typeof v === 'string' && v.trim()) {
      return v;
    }
  }
  for (const v of Object.values(rec)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const found = findEditorType(v, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

export async function resolveEditorType(...sources: unknown[]): Promise<string | null> {
  for (const source of sources) {
    const fromPayload = normalizeEditorType(findEditorType(source));
    if (fromPayload) return fromPayload;
  }

  try {
    const res = await elevatedGetEditorUrls();
    const raw =
      (res as { urls?: { editorType?: string } })?.urls?.editorType ??
      (res as { editorType?: string })?.editorType;
    return normalizeEditorType(raw);
  } catch (err) {
    console.warn('[editor-type] getEditorUrls failed:', err);
    return null;
  }
}
```

## Step 3 — Wire into the app-install event

The handler lives at `src/extensions/backend/events/app-install/app-install.ts` in most repos
(Calendly uses `app-installed/app-installed.ts`). Four edits:

```diff
  import { getInstallationsSupabase } from "../../../../backend/_shared/installations-supabase-client";
+ import { resolveEditorType } from "../../../../backend/_shared/resolve-editor-type";

  ...

+     const editorType = await resolveEditorType(event, instance, site);
+
      const supabase = getInstallationsSupabase();

      await supabase.from("app_installations").upsert(
        {
          instance_id: instanceId,
          app_name: (instance as any)?.appName ?? null,
+         editor_type: editorType,
          site_id: (site as any)?.siteId ?? siteId,

  ...

-     console.log("[app-installed] tracked:", instanceId);
+     console.log("[app-installed] tracked:", instanceId, { editorType });
```

Place the `resolveEditorType` call after the `getSiteProperties` block and before the Supabase client
— `instance` and `site` are already destructured from `elevatedGetAppInstance()` above it.

No `try/catch` needed: the resolver swallows its own errors and returns `null`.

**Watch the Supabase client.** Use whichever one that repo's `app-install.ts` already imports —
`getInstallationsSupabase()` (Pipedrive, Zoho, HubSpot → shared project `peofditgzrdovjjwxnta`) or
`getSupabase()` (Calendly). Do not switch it while adding this.

## Step 4 — Database column

Already present on the shared project `peofditgzrdovjjwxnta`, so most projects need nothing. For a
project pointing at its own Supabase:

```sql
alter table app_installations add column if not exists editor_type text;
```

Also add `editor_type text,` to the repo's `supabase/schema.sql` after `app_name` to keep the
checked-in DDL honest.

## Step 5 — Dev Center permission ⚠️

**This is the step that actually makes it work.**

Dev Center → the app → **Develop → Permissions → Add Permissions** →
category **Site Content** → **Read Site URLs** (`SCOPE.DC-SITES.READ-URLS`).

Without it `getEditorUrls()` is rejected on every call, the resolver catches it, and `editor_type`
is `null` forever — with no visible error. Compare against Calendly's permission list if unsure.

While you're there, confirm the app also has **Read site, business, and email details**
(`SCOPE.DEV_CENTER.APP-INSTANCE-READ`) — that backs `getAppInstance()` / `getSiteProperties()` in
the same handler.

## Step 6 — Release and reinstall

```bash
npm run typecheck   # or: npx astro check
wix release
```

Then **reinstall on a test site**. Permissions are granted at install time, so instances installed
before Step 5 never receive the new scope — an existing install will keep returning `null` until the
owner re-consents.

---

## Gotchas

- **Silent failure by design.** A missing permission, a site with no editor, and an API outage all
  produce the same `null`. The only signal is `[editor-type] getEditorUrls failed:` in the app's
  runtime log (Dev Center — there is no `wix logs` CLI command).
- **No backfill.** Rows written before the rollout stay `null` permanently. This is install-only, by
  design; nothing refreshes it on plan change or dashboard open.
- **Brand-new unpublished sites.** Even with the permission granted, sites created seconds before
  install sometimes aren't provisioned yet — the API returns empty and you get `null`. Measured at
  ~73% success in that bucket vs ~100% once a site has a real URL (261 samples, 2026-08-19).
  `site_url` and `editor_type` go null together when this happens. Not worth engineering around.
- **`UNKNOWN` is stored literally.** It has no `LABEL_BY_RAW` entry, so an unclassifiable site writes
  the string `"UNKNOWN"`, not `null`. Make sure the CMS List options allow for it.
- **Don't diverge the resolver.** Keeping the file byte-identical across projects is what makes this
  copy-paste safe. If it needs a change, change it everywhere.

---

## Per-project checklist

```
[ ] npm install @wix/urls@^1.0.73
[ ] add src/backend/_shared/resolve-editor-type.ts (verbatim)
[ ] wire 4 edits into the app-install handler
[ ] confirm editor_type column exists on that project's Supabase
[ ] Dev Center → Permissions → add "Read Site URLs"   ← the one that matters
[ ] wix release
[ ] reinstall on a test site (old installs won't have the scope)
```

---


