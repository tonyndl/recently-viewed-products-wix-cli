# Widget Thumbnail in the Editor's "Add Elements" Panel

How the **FAQ Frequently Asked Questions** app gets a real preview image on its card in
`Add Elements → App Widgets`, instead of the grey placeholder square.

Portable: copy this file into any Wix CLI app repo.

> Verified against `@wix/astro@2.39.0` source (`build/integration/*`). This behaviour is
> **not covered by the bundled `wix-app` skill docs** — `presets` appears nowhere in
> `.agents/skills/wix-app/references/`. The type definitions are the only real spec.

---

## 1. What the panel actually renders

When a user opens **Add Elements → App Widgets**, Wix builds that pane from your app's
registered extensions:

| Thing in the panel | Where it comes from |
|---|---|
| Uppercase section header (`FAQ FREQUENTLY ASKED QUESTIONS`) | The **app name** in the Wix Dev Center — not your code |
| List item + right-pane heading (`FAQ Widget`) | The custom element's `name` field |
| **The image on the card** | The **preset's** `thumbnailUrl` |
| Grey placeholder square | What you get when **no preset is defined** |

The image is a property of a **preset**, not of the widget. No presets → no image.

This is confirmed in the build output (`index.mjs:20018`), where the Dev Center payload is
assembled:

```js
presets: extension.options.presets ?? [],
```

Omit `presets` and an **empty array** ships. That is exactly why apps sitting next to yours
in the same panel (e.g. "Smart Quiz & Polls") show a grey icon — they never declared one.

---

## 2. The implementation

`src/site/widgets/custom-elements/<widget>/<widget>.extension.ts`

```ts
import { extensions } from '@wix/astro/builders';

export const faqWidget = extensions.customElement({
  id: 'b2d4e6f8-1a3c-4e5f-9b7d-2c8e0a4f6b2d',
  name: 'FAQ Widget',                 // ← label in the panel list
  tagName: 'faq-widget',
  element: './site/widgets/custom-elements/faq-widget/widget.tsx',
  settings: './site/widgets/custom-elements/faq-widget/panel.tsx',
  installation: { autoAdd: true },
  width: { defaultWidth: 800, allowStretch: true },
  height: { defaultHeight: 250 },
  presets: [
    {
      id: 'c1a2b3d4-e5f6-7890-abcd-ef1234567890',  // unique UUID, stable forever
      name: 'FAQ Accordion',                       // preset label
      thumbnailUrl: 'https://i.imgur.com/iyNsdvE.png',  // ← THE IMAGE
    },
  ],
});
```

That's the whole feature. Three lines.

Then register it as normal in `src/extensions.ts`:

```ts
export default app().use(faqWidget);
```

---

## 3. The exact type — there are no other fields

From `@wix/astro/build/integration/index-DsZZFk-J.d.mts`:

```ts
type DevCenterCustomElementPresets = Array<{
  id: string;
  name: string;
  thumbnailUrl: string;
}>;

interface Options {            // extensions.customElement(...)
  id: string;
  name: string;
  tagName: string;
  element: string;
  height: { defaultHeight: number; heightMode?: 'AUTO' | 'FIXED' | 'UNKNOWN' };
  width: { defaultWidth: number; allowStretch?: boolean; stretchByDefault?: boolean };
  installation: { autoAdd: boolean; essential?: boolean };
  presets?: DevCenterCustomElementPresets;   // ← optional
  settings?: string;
  behaviors?: { dashboard?: {...}; settings?: {...} };
  createdBy?: CreatedByConfig;
}
```

Two things worth knowing:

- **All three preset fields are required.** No `?` on any of them. Once you add a preset
  you *must* supply a `thumbnailUrl` — there is no "preset without an image" mode.
- **There are no other preset options.** No description, no tooltip, no category, no
  ordering hint, no dark-mode variant. `id`, `name`, `thumbnailUrl`. That's the whole API.

---

## 4. The rule that trips everyone up

> `thumbnailUrl` **must be an absolute, publicly reachable URL.**

The Add Elements panel is rendered by the **Wix editor UI, on wix.com** — it is *not*
served from your app's origin or your dev server. A relative path like
`/faq-widget-thumb.svg` resolves against Wix's domain and 404s.

**This is now provable from the source, not just inferred.** The builder is a pure
pass-through (`builders-CLzxQGot.mjs:197`):

```js
function customElement(options) {
  return { type: "CustomElement", options };
}
```

No URL rewriting. No asset registration. No Vite/Astro pipeline involvement. Your string
travels verbatim from your `.extension.ts` into the Dev Center component payload. Compare
this with `presetCssUrl` on the *siteComponent* extension family (see §9), which the build
**does** resolve into a hashed asset URL — Wix knows how to do path resolution here and
deliberately does not do it for `thumbnailUrl`.

**Evidence this app learned it the hard way:** `public/faq-widget-thumb.svg` still sits in
this repo — a hand-drawn 288×192 accordion mockup — referenced *nowhere* in the source.
Someone built a local thumbnail, found it never loaded, and switched to an externally
hosted PNG. The SVG is dead weight.

Also required:
- Served over **HTTPS**
- **No auth, no cookies, no referrer check** — Wix fetches it from a context you don't control
- A **direct image URL** (ends in `.png` / `.jpg`), not a page that *contains* the image

---

## 5. Nothing validates this URL — failures are silent

I grepped `@wix/cli` and `@wix/astro` for any validation of `thumbnailUrl`. **There is
none.** No format check, no reachability check, no build-time warning.

Consequences:
- A typo'd URL builds and releases cleanly, then renders a blank card for every user
- A dead/purged image degrades **silently in production** — nothing alerts you
- Your only feedback loop is opening the editor and looking

Treat the URL as an untested runtime dependency, because that's what it is.

---

## 6. Image spec

| Property | Value used here |
|---|---|
| Dimensions | **288 × 192** (3:2) |
| Format | PNG |
| Content | A screenshot/mockup of the widget as it looks on a real site |

The 3:2 ratio matters — the panel card is landscape, and a square or portrait image gets
letterboxed with dead space.

What makes a good thumbnail: a **rendered screenshot of the actual widget**, cropped tight,
on a branded background. This app uses a purple gradient card with a "By PURPLE Apps"
badge and a laptop mockup showing the live FAQ accordion. It reads as a product shot, not
a wireframe — that's what makes it stand out against neighbours showing grey squares.

---

## 7. Hosting on imgur (what this app does)

1. Render/screenshot your widget, crop to **288×192**, export as PNG.
2. Go to <https://imgur.com/upload> and drop the file in. No account strictly required,
   but **use an account** (see §10).
3. **Get the direct link, not the page link.** On the uploaded image:
   right-click → *Copy image address*.
   - ✅ Correct: `https://i.imgur.com/iyNsdvE.png`
   - ❌ Wrong: `https://imgur.com/a/iyNsdvE` or `https://imgur.com/gallery/...`
     — those are HTML pages; the panel renders nothing.
4. Paste that `i.imgur.com/....png` URL into `thumbnailUrl`.
5. Sanity check it in a private/incognito window with no imgur session — if it renders
   there, Wix can fetch it.

---

## 8. Verifying it

```bash
# 1. Confirm the URL is a real image, publicly, with no cookies:
curl -sI 'https://i.imgur.com/YOUR_ID.png' | head -5
#    Expect: HTTP/2 200  +  content-type: image/png

# 2. Ship it — the panel reads published extension metadata:
npm run build
npm run release
```

Then in the editor: **Add Elements → App Widgets → your app's section.**

If you still see the grey square:
- Is the extension actually `.use()`d in `src/extensions.ts`?
- Did you `wix release`? The panel reads *published* app metadata, not your dev server.
- Hard-refresh the editor — the panel caches aggressively.
- Open the URL in incognito. If it 403s or shows an imgur "removed" page, that's the bug.
- Remember §5: the toolchain will never tell you. Check by eye.

---

## 9. Where this technique does NOT apply

**Site plugins cannot have a preset thumbnail — at all.** In `index.mjs:20040`, the
`SitePlugin` branch hardcodes:

```js
presets: [],
```

Your `presets` array is ignored entirely for `extensions.sitePlugin(...)`. This is by
design — site plugins are placed into host slots (product page, cart, event details), not
picked from Add Elements, so there is no card to put an image on. If your extension is a
site plugin, skip this whole document.

**Site components** (`extensions.siteComponent(...)`) are a *different* family with a
different preset shape:

```ts
presets?: Record<string, {
  displayName: string;
  presetCssUrl?: string;   // ← resolved by the build pipeline
  thumbnailUrl?: string;   // ← still passed through verbatim
}>
```

Note the asymmetry: `presetCssUrl` **is** rewritten into a real asset URL by
`getPresetsBuild()`, while `thumbnailUrl` is just spread from your config. So the
absolute-public-URL rule from §4 applies here identically.

---

## 10. Multiple presets

Each preset is its own card in the panel. Use this to offer layout variants:

```ts
presets: [
  { id: '<uuid-1>', name: 'FAQ Accordion',  thumbnailUrl: 'https://i.imgur.com/aaa.png' },
  { id: '<uuid-2>', name: 'FAQ Two Column', thumbnailUrl: 'https://i.imgur.com/bbb.png' },
  { id: '<uuid-3>', name: 'FAQ Compact',    thumbnailUrl: 'https://i.imgur.com/ccc.png' },
],
```

**Never change a preset `id` after release** — it identifies existing placed instances.
Change the name and thumbnail freely; keep the UUID frozen.

Note that the preset carries **no styling payload** for custom elements — unlike site
components, there is no `presetCssUrl`. A custom-element preset is purely a *label + image*
that inserts the same widget. If you want the presets to actually differ in appearance, you
have to key off the preset in your own widget/panel code and set your own defaults.

---

## 11. Risk: don't stay on imgur long-term

Hotlinking imgur is convenient but fragile:

- imgur rate-limits and throttles hotlinked images from high-traffic origins
- imgur has purged anonymous / non-account uploads before
- If the URL dies, **every user's editor shows a blank card**, silently (§5), and fixing it
  requires cutting a new app version

Better targets, same three lines of code:
- **Wix Media** — upload to your own Wix site's media manager and use the static URL.
  Keeps the asset inside the platform you're already shipping on.
- **Any CDN you control** — Cloudflare R2, S3+CloudFront, a GitHub Pages repo.

This app deploys via `@astrojs/cloudflare`, so a Cloudflare-hosted asset is a natural fit
and removes the third-party dependency entirely.

---

## 12. Copy-paste template

```ts
import { extensions } from '@wix/astro/builders';

export const myWidget = extensions.customElement({
  id: '<uuid>',
  name: 'My Widget',
  tagName: 'my-widget',
  element: './site/widgets/custom-elements/my-widget/widget.tsx',
  settings: './site/widgets/custom-elements/my-widget/panel.tsx',
  installation: { autoAdd: true },
  width: { defaultWidth: 800, allowStretch: true },
  height: { defaultHeight: 250 },
  presets: [
    {
      id: '<uuid>',
      name: 'Default',
      thumbnailUrl: 'https://i.imgur.com/XXXXXXX.png', // 288×192 PNG, direct link
    },
  ],
});
```

## Checklist

- [ ] Extension is a **customElement**, not a sitePlugin (§9)
- [ ] Thumbnail rendered at **288×192**, PNG
- [ ] Uploaded, **direct** `i.imgur.com/*.png` link copied (not the gallery page)
- [ ] URL loads in incognito with no session
- [ ] `presets` array present, all three fields supplied, stable UUID `id`
- [ ] Extension `.use()`d in `src/extensions.ts`
- [ ] `wix release` run — panel reads published metadata
- [ ] Verified **by eye** in the editor — nothing validates the URL (§5)
- [ ] Migration to Wix Media / own CDN planned before real traffic
