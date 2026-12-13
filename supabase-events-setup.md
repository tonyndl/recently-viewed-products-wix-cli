# App Events → Supabase — Setup Guide (Collapsible Menu)

This app mirrors its **install / uninstall / billing lifecycle** into a shared PURPLE
Supabase table (`app_installations`) using four Wix **app‑instance webhooks**. Wix
delivers the events to backend event extensions; each handler writes to Supabase.

Rows for this app are identified by **`app_name = "Collapsible Menu"`** (`APP_NAME` in
`src/constants/index.ts`).

> **One rule:** the Supabase credentials live **only** in Wix env vars / `.env.local`.
> The `service_role` key is full‑admin (bypasses RLS) — **never** hardcode it in code,
> docs, or anything that gets committed.

---

## 1. Dependencies

```bash
corepack yarn add @supabase/supabase-js @wix/business-tools
```

- `@supabase/supabase-js` — the Supabase client.
- `@wix/business-tools` — `siteProperties.getSiteProperties()` for the business‑info
  enrichment on install (business name, phone, country/city, category). This pulls in a
  **site‑properties read permission scope** that a release registers.

---

## 2. Environment variables (per app!)

Wix env vars are **stored per app** — setting them on another app does **not** carry over.
Run these **inside this app's folder** so they target the correct `appId`:

```bash
cd /path/to/collapse-menu            # the folder with this app's wix.config.json
wix env set --key SUPABASE_URL          --value "https://peofditgzrdovjjwxnta.supabase.co"
wix env set --key SUPABASE_SERVICE_KEY  --value "<service_role key>"
```

- **`SUPABASE_URL`** — the shared PURPLE project: `https://peofditgzrdovjjwxnta.supabase.co`
- **`SUPABASE_SERVICE_KEY`** — the `service_role` secret. Get it from **Supabase →
  Project Settings → API → `service_role`**, or `wix env pull` in another PURPLE app that
  already has it. Use the **same** key across PURPLE apps that share this project.
- **Re‑release after setting** — the deployed backend reads these at deploy time, so a new
  `wix release` is needed for production to pick them up.
- **Local dev** — put the same two keys in `.env.local` (git‑ignored) for `wix dev`.

> ⚠️ **The #1 cause of "webhook shows SUCCESS but no Supabase row" is these two vars not
> being set for _this_ app.** See [Gotchas](#8-gotchas).

---

## 3. Supabase table — `app_installations`

This table is **shared across PURPLE apps** and already exists in the project, so you don't
need to create it — rows are distinguished by `app_name` (`"Collapsible Menu"`). For
reference, the columns this integration reads/writes:

| Column | Type | Written by |
|---|---|---|
| `instance_id` | `text` **unique** | install (upsert key) |
| `app_name` | `text` | install |
| `site_id` | `text` | install |
| `owner_email` | `text` | install |
| `business_name`, `phone`, `country`, `city`, `category`, `sub_category` | `text` | install (business‑info) |
| `site_display_name`, `site_url`, `site_locale` | `text` | install |
| `is_free` | `bool` | install + billing sync |
| `package_name`, `billing_cycle` | `text` | install + billing sync |
| `billing_started_at`, `billing_expiration_date` | `timestamptz` | install + billing sync |
| `auto_renewing` | `bool` | install + billing sync |
| `free_trial_status` | `text` | install + billing sync |
| `installed_at`, `removed_at` | `timestamptz` | install / uninstall |
| `is_active` | `bool` | install (`true`) / uninstall (`false`) |

**Requirement:** `instance_id` must be **unique** — the install handler upserts with
`onConflict: "instance_id"`.

Fresh‑project reference (only if you're **not** reusing the shared table):

```sql
create table app_installations (
  instance_id            text primary key,
  app_name               text,
  site_id                text,
  owner_email            text,
  business_name          text,
  phone                  text,
  country                text,
  city                   text,
  category               text,
  sub_category           text,
  site_display_name      text,
  site_url               text,
  site_locale            text,
  is_free                boolean,
  package_name           text,
  billing_cycle          text,
  billing_started_at     timestamptz,
  billing_expiration_date timestamptz,
  auto_renewing          boolean,
  free_trial_status      text,
  installed_at           timestamptz,
  removed_at             timestamptz,
  is_active              boolean
);
```

---

## 4. Files

| File | Role |
|---|---|
| `src/backend/_shared/supabase-client.ts` | `getSupabase()` — lazy client from `SUPABASE_URL` / `SUPABASE_SERVICE_KEY`. **No secrets in the file** — reads env only; returns `null` when unconfigured. |
| `src/backend/_shared/sync-billing.ts` | `syncBillingToSupabase(instanceId, logPrefix)` — re‑reads the app instance and updates billing/trial fields on the row. |
| `src/extensions/backend/events/app-installed/` | install handler + `.extension.ts` |
| `src/extensions/backend/events/app-removed/` | uninstall handler + `.extension.ts` |
| `src/extensions/backend/events/paid-plan-purchased/` | plan‑purchased handler + `.extension.ts` |
| `src/extensions/backend/events/paid-plan-changed/` | plan‑changed handler + `.extension.ts` |

`getSupabase()` env reader (works in both `wix dev` and the deployed backend):

```ts
function readEnv(key: string): string | undefined {
  const fromMeta = (import.meta as any)?.env?.[key];
  if (fromMeta) return fromMeta;
  const proc = (globalThis as any).process;
  return proc?.env?.[key];
}
```

---

## 5. Event → Supabase action map

| Wix event | SDK handler | Folder | Supabase action |
|---|---|---|---|
| **App Installed** | `onAppInstanceInstalled` | `app-installed/` | `upsert` full row (instance + site + billing + business info), `is_active: true` |
| **App Removed** | `onAppInstanceRemoved` | `app-removed/` | `update` row `is_active: false`, `removed_at: now`. *(This app stores nothing of its own on the site — the widget config lives in the site and Wix removes it automatically — so there is no data cleanup step.)* |
| **Paid Plan Purchased** | `onAppInstancePaidPlanPurchased` | `paid-plan-purchased/` | `syncBillingToSupabase()` — also fires when a **free trial starts** (Wix treats the trial start as a purchase) |
| **Paid Plan Changed** | `onAppInstancePaidPlanChanged` | `paid-plan-changed/` | `syncBillingToSupabase()` |

Each `*.extension.ts` registers the handler:

```ts
import { extensions } from "@wix/astro/builders";
export default extensions.event({
  id: "<unique-uuid>",
  source: "./extensions/backend/events/<name>/<name>.ts",
});
```

…and all are wired in `src/extensions.ts`:

```ts
export default app()
  .use(collapseMenuPage)
  .use(collapseSection)
  .use(appInstalled)
  .use(appRemoved)
  .use(paidPlanChanged)
  .use(paidPlanPurchased);
```

All handlers are **best‑effort**: the Supabase call is wrapped in `try/catch`, logs on
failure, and returns normally — a failed write never makes Wix retry or error.

---

## 6. Testing / verifying

Backend events **only fire on a RELEASED app** — never in `wix dev`.

1. `wix release` (with the env vars set for production).
2. Install the app on a test Wix account.
3. **Wix Dev Center → Webhooks → Logs** should show `App Installed → SUCCESS`.
4. **Supabase → `app_installations`** should get a new row with
   `app_name = "Collapsible Menu"`.

---

## 7. Registration status — "Wix CLI" vs "Self‑managed"

In **Webhooks → Subscriptions**, the "Built on" column should read **Wix CLI** — meaning a
clean `wix release` registered and routed them. If they show **Self‑managed**, they were
created by hand in the Dev Center; an event can only have **one** handler app‑wide, so delete
the self‑managed subscriptions and re‑release so the CLI extensions claim them.

---

## 8. Gotchas

- **SUCCESS ≠ row written.** Because handlers swallow their own errors, the webhook log
  shows **SUCCESS** even if the Supabase write failed (bad/missing env vars, RLS, schema).
  To see the truth, check the backend logs for the handler's line:
  - `[app-installed] failed: Supabase not configured` → env vars missing → set them (§2).
  - `[app-installed] failed: <supabase error>` → env set but the write was rejected.
  - `[app-installed] tracked: <id>` → written; check your Supabase filter / RLS.
  - *(no line at all)* → the released backend doesn't contain the handler code.
- **Env vars are per app.** Setting them on another PURPLE app does nothing for this one —
  the single most common failure.
- **Events don't fire in `wix dev`** — released app only.
- **`@wix/business-tools` adds a permission scope** — the install handler's business‑info
  enrichment (and `owner_email`, which needs *Read Site Owner Email*) requires scopes that a
  release must register. These fields are best‑effort until then.
- **Array fields must be flattened for text columns.** `siteProperties` `categories.secondary`
  is a **`string[]`** — writing it straight to the `sub_category` text column stores a JSON
  array like `["Local Business"]`. The install handler joins it: `secondary?.join(', ') || null`.
  (`categories.primary` is already a plain string.)

---

## 9. File map

```
src/
├── backend/_shared/
│   ├── supabase-client.ts        # getSupabase() — env-based client
│   └── sync-billing.ts           # syncBillingToSupabase()
├── extensions.ts                 # registers the dashboard page, widget, + 4 event extensions
└── extensions/
    └── backend/events/
        ├── app-installed/        # onAppInstanceInstalled        → upsert row (is_active: true)
        ├── app-removed/          # onAppInstanceRemoved           → is_active: false, removed_at
        ├── paid-plan-purchased/  # onAppInstancePaidPlanPurchased → sync billing (also fires on trial start)
        └── paid-plan-changed/    # onAppInstancePaidPlanChanged   → sync billing
```
