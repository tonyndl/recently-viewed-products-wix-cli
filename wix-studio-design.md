# Wix Studio design (odeditor theme): moving a PURPLE app across

Built and verified in **Portfolio & Case Studies** on 2026-10-28. Do the steps in order. Every value
below was either measured from WDS 1.330.2 or copied from one of these apps:

- **Calendly**: `~/Downloads/wix-calendly-integration-main (6)/wix-calendly-integration-main`. When this
  guide doesn't cover something, do what Calendly does (Tony: "do everything as done in
  wix-calendly-integration-main (6)").
- **Canva**: `~/Downloads/wix-canva-integration-main (3)/wix-canva-integration-main`
- **Portfolio**, a finished migration: `~/Desktop/portfolio-&-case-studies/portfolio-case-studies`. Its
  files are listed in Appendix C.

---

## 0. What the "new Studio design" actually is

Wix's new Studio design went live on 2026-10-27. It is **not** a new set of components. It is the
WDS **odeditor** theme, and you turn it on by importing a different global stylesheet:

| | `styles.global.css` (old) | `styles-odeditor.global.css` (new) |
| --- | --- | --- |
| What's in it | Component rules only. It has no colour values: every `--wds-*` variable is filled by the host or falls back. | Component rules **plus** the odeditor values, set on `:root, .wds-tokens` (for example `--wds-color-blue-100: #2f5dff`). |

Once it is imported:

- The primary blue changes from `#116DFF` to `#2F5DFF` (an indigo). Hover changes from `#0F62E6` to `#1C3FE5`.
- Ink changes from `#000624` to `#151414`, and every grey turns warm. For example the standard border
  changes from `#DFE5EB` to `#E8E7E7`.
- Buttons get 8px corners instead of pill ends.
- WDS `Card` corners grow from 8px to 16px. The raised shadow becomes a soft four-layer shadow.
- The page-header title shrinks from heading-1 bold (28px, 700) to heading-2 medium (24px, 500).
- WDS `Tabs` become a grey segmented pill.
- **Premium turns blue.** Every `--wds-color-*-premium-*` token now points at the blue scale, so
  `skin="premium"` buttons, badges, `Text` and `TextButton` are blue, not purple.

WDS components restyle themselves. The work is in everything the app draws by hand:

- hex colours in `styles/*.ts`
- radii and shadows on hand-built cards
- any geometry that was measured against the old page header

**`features={{ newColorsBranding: true }}`:** Calendly and Canva pass this to `WixDesignSystemProvider`,
but it has been a deprecated no-op since WDS 1.162. Don't add it. If it's already there, leave it.

---

## 1. Decisions already made (don't re-ask)

1. **Payment buttons are blue.** Leave `skin="premium"` exactly as the theme draws it. Never re-point
   the premium tokens back to purple: Portfolio did that once and Tony reversed it on 2026-10-28.
   Purple is retired from the dashboard and panel UI.
2. **Hand-drawn plan surfaces use the premium colour too.** That means crowns, the popular pricing
   ring, the paid plan chip, the panel upgrade box and the price icon discs. They read it from
   `THEME.premium*`, which equals the theme's premium blue.
3. **Upsell cards stay amber, with a blue button**, as Calendly draws them. This covers the dashboard
   free-trial banner and the "go premium" stat tile. Blueprint §3.2 still applies: one saturated thing
   per surface, and that thing is now the blue premium button.
4. **The billing toggle is Calendly's:** a plain WDS `SegmentedToggle`, `size="medium"`, in a 240px
   slot, labelled "Monthly" and "Yearly". **No "Save N%" badge.** It still opens on Yearly, and it is
   still hidden when no tier has a yearly price.
5. **Every other button is black** (Tony, 2026-10-28). A filled button that isn't about payment is
   WDS `skin="dark"`: black `#151414`, white text. An outlined one is `skin="dark" priority="secondary"`:
   a `#767574` outline and black text. Those are the exact pixels of Tony's reference (Wix's own
   "More Actions" beside "Add Event"), so don't hand-paint a pure-black border instead. Delete stays
   red. See Step 7.
6. The house rules don't change. No tilted cards. Every visible string goes through WDS `Text` or
   `Heading`. Styles live in `styles/*.ts`. Plan limits are offers, not errors.

---

## 2. Before you start

- Use Node 22. Build with `npm run build`, never the global `wix`.
- Check that the installed WDS includes the theme:
  `ls node_modules/@wix/design-system/styles-odeditor.global.css`. Every Desktop app checked on
  2026-10-28 has it (WDS 1.295 and up). If it's missing, update `@wix/design-system` the way that app
  installs packages.
- Take "before" screenshots of every dashboard tab and every panel tab, for comparison.
- Run the test suites first, so you know what was already failing.

---

## Step 1: Swap the stylesheet in every WDS root

Find every root:

```bash
grep -rn --include=*.tsx --include=*.ts "design-system/styles" src
```

Each root that renders WDS changes one line. That includes dashboard pages, dashboard modals (Canva's
`design-details` modal is one), Editor settings panels, and dashboard plugins:

```tsx
// before
import '@wix/design-system/styles.global.css';

// after: Wix's new Studio look (odeditor theme). See THEME in constants for what it changes.
import '@wix/design-system/styles-odeditor.global.css';
```

- Import one stylesheet per root, never both.
- Sub-components still import no stylesheet (house rule). If one does, delete that import; the root's
  import covers it.
- **The site widget (`widget/`) doesn't take a WDS theme.** It renders the merchant's design. Leave it,
  and its skins, alone.
- Update comments that name the old file. Examples: the NOTE in buy-x-get-y's `MoreAppsByUs`, and the
  header comment in map-store-locator's `panel/theme.ts`.
- **The panel is a special case.** The Editor injects its own theme file into the panel iframe, and
  the odeditor sheet now sets tokens too. Calendly and Canva both ship their panels this way, and
  Portfolio's panel is correct in the headless tests. After release, still open the panel once in a
  real Editor session and look at it. Pay attention to toggles: map-store-locator documents a host rule
  that turns unchecked toggles black (see `WDS_PANEL_TOGGLE_THEMING.md` in that app).

---

## Step 2: Point `THEME` at the theme's own values

Blueprint §3.1's `THEME` is the old palette. Replace its values with odeditor primitives, and name each
primitive in a comment beside its value.

**Keep the key names** wherever the role is the same (`ink`, `border`, `wixBlue` and the rest), so every
reference moves with them. Only the `purple*` keys get renamed, to `premium*`.

Portfolio's block, to copy and trim to the keys the app uses:

```ts
// ─── Typography (blueprint §2.1) ─────────────────────────────────────────────
export const WDS_FONT =
  'var(--wds-font-family-default, Madefor, "Helvetica Neue", Helvetica, Arial, sans-serif)';

/*
 * ─── The WDS theme: Wix's new Studio look ("odeditor") ─────────────────────
 *
 * Wix moved its dashboards to the odeditor theme (2026-10-27): an indigo blue
 * (#2F5DFF, was #116DFF), warm near-black ink, warm greys in place of the old
 * blue-tinted ones, 16px cards and 8px (not pill) buttons. The dashboard and
 * the Editor panel both import `styles-odeditor.global.css` instead of
 * `styles.global.css`: the same switch the Calendly and Canva apps made.
 *
 * Every value below is one of that theme's own primitives (named alongside),
 * so the app's hand-drawn surfaces sit next to the re-themed WDS components
 * without looking like the old system.
 */

/** A page-level card: the theme's Card radius, so ours match WDS's own. */
export const SURFACE_RADIUS = 'var(--wds-card-border-radius, 16px)';
/** A page-level card's lift: the theme's soft four-layer raise. */
export const SURFACE_SHADOW = 'var(--wds-shadow-surface-raised, 0 1px 2px rgba(19,23,32,.05))';

// ─── Colour tokens (blueprint §3.1): never hand-write a hex in a component ──
export const THEME = {
  /**
   * Plan & payment surfaces: the crowns, the popular pricing ring, the price
   * tiles. The theme's PREMIUM colour, which in odeditor is its blue: exactly
   * what WDS draws `skin="premium"` buttons and badges in, so a hand-drawn
   * crown and the Upgrade button beside it are one colour. Blue, as the
   * Calendly app does it (Tony, 2026-10-28); purple is retired.
   */
  premium: '#2F5DFF', // blue-100 = --wds-color-fill-premium-primary
  premiumDark: '#1C3FE5', // blue-50 = premium hover
  premiumSoft: '#F5F7FF', // blue-600 = --wds-color-fill-surface-premium
  premiumBorder: '#D5DFFF', // blue-400 = --wds-color-border-premium-secondary
  premiumText: '#2F5DFF', // blue-100 = --wds-color-text-premium

  ink: '#151414', // black-100
  inkSoft: '#383838', // black-200: strong secondary text
  bodySecondary: '#525150', // black-300
  /** Tool icons and quiet glyphs. */
  tool: '#767574', // black-400
  faint: '#A8A6A5', // black-500
  border: '#E8E7E7', // black-600
  borderSubtle: '#F0EFEF', // black-700
  surface: '#FFFFFF',
  surfaceTint: '#F0EFEF', // black-700
  /** A barely-there panel inside a white card: list heads, footers, wells. */
  surfaceSoft: '#F8F6F6', // black-750
  surfaceFaint: '#FBFAFA',

  /** The dashboard's accent: the theme's primary blue. Kept under its old
   *  name so every reference moves with it. */
  wixBlue: '#2F5DFF', // blue-100
  blueDeep: '#1C3FE5', // blue-50: hover / pressed
  blueSoft: '#EAEFFF', // blue-500
  blueWash: '#F5F7FF', // blue-600
  blueBorder: '#D5DFFF', // blue-400
  blueLine: '#ACBEFF', // blue-300
  blueText: '#1C3FE5', // blue-50
  success: '#4B916D', // green-100
} as const;

export const GRADIENT = {
  /** The non-plan accent: tiles, tabs, empty states. */
  blue: `linear-gradient(135deg, #597DFF 0%, ${THEME.wixBlue} 100%)`, // blue-200 → blue-100
  blueWash: `linear-gradient(135deg, ${THEME.blueWash} 0%, ${THEME.blueSoft} 100%)`,
  success: 'linear-gradient(90deg, #EFFAE5 0%, #DDF3CF 100%)', // green-500 → toward green-400
  warning: 'linear-gradient(90deg, #FFFBEB 0%, #FEF3C7 100%)',
} as const;

// AMBER (blueprint §3.2) is unchanged: the upsell card colour stays amber.
```

Then remove the old purple:

| Old | Replace with |
| --- | --- |
| `THEME.purple` | `THEME.premium` on a plan surface; `THEME.wixBlue` anywhere else |
| `THEME.purpleDark` | `THEME.premiumDark` |
| `THEME.purpleSoft` | `THEME.premiumSoft` |
| `THEME.purpleBorder` | `THEME.premiumBorder` |
| `THEME.purpleText` | `THEME.premiumText` |
| `GRADIENT.brand` | Plan surface: solid `THEME.premium` (e.g. the plan chip's tile). Otherwise: `GRADIENT.blue` |
| `GRADIENT.softWash` | `GRADIENT.blueWash` |
| Any CSS block that re-points `--wds-color-*-premium-*` at purple (Portfolio's was called `WDS_PLAN_PURPLE_CSS`) | Delete it, and the `<style>` that injects it |

`grep -rn "THEME.purple\|GRADIENT.brand\|GRADIENT.softWash\|PLAN_PURPLE" src` must come back empty.

---

## Step 3: Sweep the hand-written hex

List what's left (case-insensitive). The pattern covers the old WDS primitives and the blueprint palette:

```bash
grep -rniE --include=*.ts --include=*.tsx --exclude-dir=widget \
  "#(116DFF|0F62E6|5999FF|A8CAFF|D6E6FE|E7F0FF|F4F7FF|000624|44485F|595D70|868AA5|ACAFC4|DFE5EB|ECEFF3|F6F7F9|9333EA|7E22CE|F5F0FF|E4D4FF|6B21A8|F3E9FF|EDE4FF|FBEEFF|1A1B25|5B6472|9AA3B2|E7E9F0|EDEFF3|F0F2F5|25A55A)\b|rgba?\(\s*17,\s*109,\s*255|rgba?\(\s*0,\s*6,\s*36" src
```

Replace each hit with the **`THEME` key for its role**, not with a raw new hex:

| Role | Old (WDS default / blueprint) | odeditor | `THEME` key |
| --- | --- | --- | --- |
| Primary blue | `#116DFF` | `#2F5DFF` | `wixBlue` |
| Blue hover / pressed / blue ink | `#0F62E6` | `#1C3FE5` | `blueDeep`, `blueText` |
| Blue mid (gradient start) | `#5999FF` | `#597DFF` | inside `GRADIENT.blue` |
| Blue line | `#A8CAFF` | `#ACBEFF` | `blueLine` |
| Blue border | `#D6E6FE` | `#D5DFFF` | `blueBorder` |
| Blue soft fill | `#E7F0FF` | `#EAEFFF` | `blueSoft` |
| Blue wash | `#F4F7FF` | `#F5F7FF` | `blueWash` |
| Ink | `#000624`, `#1A1B25` | `#151414` | `ink` |
| Strong secondary text | `#44485F` | `#383838` | `inkSoft` |
| Secondary text | `#595D70`, `#5B6472` | `#525150` | `bodySecondary` |
| Tool icons | `#868AA5` | `#767574` | `tool` |
| Faint / placeholder | `#ACAFC4`, `#9AA3B2` | `#A8A6A5` | `faint` |
| Border | `#DFE5EB`, `#E7E9F0` | `#E8E7E7` | `border` |
| Divider / tint | `#ECEFF3`, `#EDEFF3`, `#F0F2F5` | `#F0EFEF` | `borderSubtle`, `surfaceTint` |
| Soft panel / well | `#F6F7F9` | `#F8F6F6` | `surfaceSoft` |
| Plan purple | `#9333EA` | `#2F5DFF` | `premium` |
| Plan purple dark | `#7E22CE` | `#1C3FE5` | `premiumDark` |
| Plan purple washes | `#F5F0FF`, `#F3E9FF`, `#EDE4FF`, `#FBEEFF` | `#F5F7FF` / `#EAEFFF` | `premiumSoft` / `blueSoft` |
| Plan purple border | `#E4D4FF` | `#D5DFFF` | `premiumBorder` |
| Plan purple ink | `#6B21A8` | `#2F5DFF` | `premiumText` |
| Success green | `#25A55A` | `#4B916D` | `success` |
| Blue in rgba | `rgba(17,109,255,a)` | `rgba(47,93,255,a)` | |
| Ink in rgba | `rgba(0,6,36,a)` | `rgba(21,20,20,a)` | |

If a file's styles import nothing from constants yet, add `import { THEME } from '<…>/constants';`.

**Leave these alone.** Portfolio kept every one of them:

- **The site widget and its skins.** They are the merchant's design, not Wix's.
- **Status colours** (red/amber/green washes, error text). WDS `skin="error"` and the other status
  skins re-theme themselves.
- **`AMBER`**, the upsell palette (decision 3).
- **The "More apps by us" row hover `#F8F9FB`.** Calendly keeps it: `components/MoreAppsCard.tsx:123`.
- **Mock-ups and stages**, such as a phone-frame bezel or a dark photo-crop stage.
- **The plan chip's free and trial palettes.** They are the shared PURPLE marker; only its paid state
  moves (Step 6).
- **Files copied from a handed guide.** Examples: the guided tour's `tour.css`, which still has
  `#3899EC` / `rgba(17,109,255,…)`, and `src/shared/ratePopup.ts` from `RATE_POPUP_IMPLEMENTATION.md`,
  which has `#116DFF`. Guides are followed verbatim, so list these for Tony as a question instead of
  changing them. (The Step 3 grep only scans `.ts` / `.tsx`, so search `.css` files separately.)
- **The Dev Center sale banner's violet `SALE` palette.** Portfolio kept it, but Tony hasn't confirmed
  it, so ask before changing it.

---

## Step 4: Shape and depth

WDS components already have the new corners, so **never set a radius on a WDS `Button` or `Card`.** Hand-built
surfaces follow this table:

| Surface | Radius | Shadow |
| --- | --- | --- |
| Page-level cards that sit next to WDS `Card`s: stat cards, the table card, editor section cards, the editor form/preview cards, pricing tier cards, the current-plan card, an empty-state card | `SURFACE_RADIUS` (16) | `SURFACE_SHADOW` |
| Banners and tiles inside the page: free-trial banner, upgrade modal art, sample/showcase frames | `12` (as Calendly's trial banner) | unchanged |
| Panel boxes, inline chips, small notes | `8` | none |
| Pills and icon discs | `999` / `'50%'` | unchanged |

Keep the `1px solid ${THEME.border}` on cards (blueprint §3.4: never a shadow without a border).

---

## Step 5: Page-header geometry

### 5a. The minimised title

PURPLE dashboards keep the app name full-size when the header collapses on scroll. Most apps did this
with hard-coded old-theme numbers (`28px` / `700` / `36px`). Under odeditor those numbers make the
collapsed title **bigger and bolder than the full one**. Point the override at whatever the theme gives
the full title:

```tsx
{/* The app's name keeps its full size when the header collapses on
    scroll: whatever size the theme gives the full title. */}
<style>{`
  [data-hook="page"] {
    --wds-page-header-title-minimised-font-size: var(--wds-page-header-title-font-size, 28px);
    --wds-page-header-title-minimised-font-weight: var(--wds-page-header-title-font-weight, 700);
    --wds-page-header-title-minimised-line-height: var(--wds-page-header-title-line-height, 36px);
    --wds-page-header-title-minimised-letter-spacing: normal;
  }
`}</style>
```

Replace the `var(--wsr-heading-…)` versions. number-counter, testimonial-slider, wedding-gift-registry,
baby-gift-registry and map-store-locator all have them. No WDS theme defines those variables, so they
always fall back to 28px / 700 / 36px. If the app also has number-counter's
`[data-hook="page"] .wds-page-header__actions-bar--minimized { align-self: center }` nudge, keep it.

### 5b. The sticky live preview

The collapsed header bar is now **shorter**. Under the old theme it ended at 79px; with the override
above it ends at **73px**. WDS still pins `Page.Sticky` content at 66px. Portfolio's formula from
`STICKY-PREVIEW-GAPS.md` still applies:

> `paddingTop` = (header bar bottom − 66) + the gap you want

That gives `7 + 10 = 17`:

```ts
// 17 = 7 (the collapsed header bar ends at 73px, 7px past WDS's 66px pin;
// it was 79 → 23 under the old theme) + the 10px gap.
previewSticky: { minWidth: 0, alignSelf: 'start', paddingTop: 17, marginTop: -17 } as CSSProperties,
```

Keep any other keys the app already has on that style (for example `zIndex: 3`). **Measure, don't
assume:** scroll until the header collapses and the preview pins, then run this in the console:

```js
const bar = document.querySelector('.wds-page__page-header-container').getBoundingClientRect();
const card = document.querySelector('<the pinned preview card>').getBoundingClientRect();
({ headerBottom: Math.round(bar.bottom), topGap: Math.round(card.top - bar.bottom) });
// expect { headerBottom: 73, topGap: 10 }
```

Portfolio's "pinned live preview" e2e flow failed with `topGap 16` until this changed from 23 to 17.
Apps whose sticky test asserts a 10px gap will catch it the same way.

### 5c. The desktop/phone preview switch

Every PURPLE live preview has the same icon-only `SegmentedToggle` (desktop / phone) beside
"Live preview". Under odeditor, WDS sizes an icon-only segment to its 18px icon plus 12px a side, so
the pair shrinks to a 92px sliver. Give it a fixed slot that it stretches to, as the toolbar's view
switch already does. WDS then shares the slot out evenly, 60px a segment:

```ts
// styles/preview.ts (or wherever the preview head's styles live)
/** The desktop/phone switch's slot: a grid stretches the switch to it, and WDS shares it out. */
deviceSwitch: { display: 'grid', width: 128, flex: '0 0 auto' } as CSSProperties,
```

```tsx
<div style={styles.deviceSwitch}>
  <SegmentedToggle size="small" selected={device} onClick={(_e, value) => setDevice(value as PreviewDevice)}>
    …the two icon buttons, unchanged…
  </SegmentedToggle>
</div>
```

Don't put a width on the segments themselves. An earlier version forced 76px segments and the two
boxes looked stretched. Check it: the group measures 128px and each segment 60px.

---

## Step 6: Plan and payment surfaces

Follow Calendly's treatment for each surface (line numbers are approximate):

| Surface | Treatment | Calendly |
| --- | --- | --- |
| Header upgrade / "Start Free Trial" button | `<Button skin="premium" prefixIcon={<Icons.PremiumFilled />}>`, unchanged; it is blue now | `my-page.tsx` ~350 |
| Header plan badge | `<Badge skin="premium" prefixIcon={<Icons.PremiumFilled />}>`; trial = `skin="success"` | ~340–347 |
| Dashboard free-trial banner | Amber card (`AMBER.wash` background, `AMBER.border`, `AMBER.glyph` crown), radius 12, `<Button size="small" skin="premium" prefixIcon={<Icons.PremiumFilled />}>` | ~822–850 |
| "Go premium" stat tile | Amber, with the same small premium button | ~645–688 |
| Pricing tier cards | Popular: `2px solid THEME.premium`. Other paid: `1px solid THEME.premiumBorder`. Free: `1px solid THEME.border`. White background, `SURFACE_RADIUS`. Badges: "Most Popular" = `skin="success" size="tiny"`, "Current Plan" = `skin="standard" size="tiny"`. Buy button = premium skin | ~1010–1050 |
| Price/icon discs on paid cards | Background `THEME.premiumSoft`, glyph `THEME.premium` (free: `blueSoft` / `wixBlue`) | |
| Crowns, `ProTag`s, locked-control marks | `THEME.premium`, or `<Text skin="premium">` | |
| Panel upgrade box | Below | `panel.tsx` ~548–570 |

Calendly hard-codes its popular ring as `#3B6AEA`. Use `THEME.premium` instead, so the ring matches
the premium button beside it.

**The pricing card style** (Portfolio `PlanUpgradeTab/ui/styles/pricingTierCard.ts`):

```ts
export const getCardStyle = (isPaid: boolean, popular: boolean): CSSProperties => ({
  border: popular ? `2px solid ${THEME.premium}` : isPaid ? `1px solid ${THEME.premiumBorder}` : `1px solid ${THEME.border}`,
  background: THEME.surface,
  borderRadius: SURFACE_RADIUS,
  // …the app's existing padding / layout keys
});
```

If the popular card still has a tinted wash fading down from its top, delete it. The ring is the
whole signal.

**The plan chip's paid state** (`ui/styles/planChip.ts`; free and trial stay as they are):

```ts
premium: {
  background: `linear-gradient(90deg, ${THEME.premiumSoft} 0%, ${THEME.blueSoft} 100%)`,
  border: THEME.premiumBorder,
  tileBg: THEME.premium,
  tileFg: THEME.surface,
},
```

**The panel's upgrade box.** Use the theme's premium-surface tokens, with the THEME values as
fallbacks:

```ts
// panel/ui/styles/upgradeBanner.ts
export const styles = {
  banner: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    padding: 14,
    borderRadius: 8,
    background: `var(--wds-color-fill-surface-premium, ${THEME.premiumSoft})`,
    border: `1px solid var(--wds-color-border-premium-secondary, ${THEME.premiumBorder})`,
    boxSizing: 'border-box',
  } as CSSProperties,
  head: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    // WDS `Text` takes its colour from these variables and ignores `style`.
    '--wds-color-text-standard-primary': THEME.ink,
  } as CSSProperties,
  crown: { color: THEME.premium, flexShrink: 0, lineHeight: 0 } as CSSProperties,
  body: { '--wds-color-text-standard-primary': THEME.bodySecondary } as CSSProperties,
};
```

```tsx
// panel/ui/upgradeBanner.tsx: the action is a WDS premium button, full width
<Button size="small" skin="premium" fullWidth prefixIcon={<Icons.PremiumFilled />} onClick={onUpgrade}>
  {trialAvailable ? 'Start Free Trial' : 'See Plans'}
</Button>
```

A click on a Pro-locked panel control still opens the upgrade page directly (unchanged rule).

---

## Step 7: Every other button is black

Tony's reference (2026-10-28) is Wix's own dashboard: an outlined **More Actions** beside a black
**Add Event**. That is WDS's `dark` skin, which the odeditor theme draws in its own black and grey:

| | What it is | What the theme draws |
| --- | --- | --- |
| `skin="dark"` | solid black, white text | fill `#151414` (black-100), hover `#383838` (black-200) |
| `skin="dark" priority="secondary"` | outlined, black text | outline `#767574` (black-400, `--wds-color-border-dark-primary`), text `#151414` |

Both match the reference screenshot pixel for pixel. Use the skin; don't paint buttons by hand.

### 7a. What changes

| Today | Becomes |
| --- | --- |
| `<Button>` with no skin: an action (Add, Save, Got it, Next, Add category, Show me around) | `<Button skin="dark">` |
| `<Button priority="secondary">`: Cancel, Back, Manage in your dashboard, Choose Image, Contact support, a More-apps button | `<Button skin="dark" priority="secondary">` |
| `<Button skin="inverted">`: the light-blue fill, deprecated in WDS 1.330 (e.g. the header's "Open Editor" / "Open Site") | `<Button skin="dark" priority="secondary">`, the outlined partner of the black button, as in the reference |
| `<IconButton skin="inverted">` or `<IconButton priority="secondary">` on a white surface: a table row's Edit / Duplicate, the crop tool's zoom − / +, a modal's close | `<IconButton skin="dark" priority="secondary">` |
| An `IconButton` on a photo or a dark gradient (e.g. a gallery thumbnail's Remove) | `skin="light"`. Black disappears there |
| A modal's second button (`CustomModalLayout` draws it outlined blue) | `secondaryButtonProps={{ skin: 'dark' }}`, merged with any props it already has: `{{ skin: 'dark', disabled: deleting }}` |
| A modal's first button, when it isn't payment or delete | `primaryButtonProps={{ skin: 'dark' }}` |
| A hand-built button painted `THEME.wixBlue` / `THEME.blueDeep` | `background: THEME.ink`, hover `THEME.inkSoft`, and a neutral shadow (`rgba(21,20,20,.18)`) in place of the blue glow |

Step 3 maps a hand-painted blue button to `THEME.wixBlue`; this step then makes it `THEME.ink`.

### 7b. What stays

- `skin="premium"`: anything about plans or payment (decision 1). Blue.
- `skin="destructive"`: Delete, Discard, including a modal's destructive first button. Red.
- `skin="light"` on photos.
- `TextButton` links: blue text with no fill or border. This step covers filled and outlined buttons
  only.
- `priority="tertiary"` icon buttons inside the Dev Center sale banner. They belong to the sale's
  own palette.
- Selection, which isn't an action: selected chips, picker rings, tab bars, `ToggleSwitch`,
  `SegmentedToggle`, checkboxes. WDS draws its own in the theme's blue; keep hand-drawn ones matching.
- The site widget.
- Drawings of Wix's own UI, such as a mock "Publish" button in an illustration. That's Wix's blue.

Buttons that came from a handed guide (the guided tour's Next / Back / "Show me around") are changed
too: Tony's instruction covers every button. Say so in your report, since it touches guide code.

### 7c. Find them

```bash
# Every WDS button. Props often continue on the lines after the tag, so read the whole tag.
grep -rn -A3 -E "<(Button|IconButton)\b" --include=*.tsx src | grep -v "/widget/"
# Modals that draw their own buttons
grep -rn -E "<(CustomModalLayout|MessageModalLayout)\b" --include=*.tsx src
# Hand-built blue fills
grep -rn -E "background: (THEME\.(wixBlue|blueDeep)|GRADIENT\.blue)" --include=*.ts src
```

Every `<Button` / `<IconButton` without `skin="premium"`, `"destructive"` or `"light"` takes a row
of the 7a table. Not every blue fill in the third search is a button: step numbers, drag badges and
icon tiles are not, so leave those.

### 7d. Check it

On each dashboard tab and in the panel, run this in the browser console:

```js
[...document.querySelectorAll('[class*="wds"][class*="button"]')]
  .filter((b) => b.offsetWidth)
  .map((b) => {
    const s = getComputedStyle(b);
    return [(b.innerText || b.getAttribute('aria-label') || '').trim(), s.backgroundColor, s.outlineColor, s.borderColor, s.color];
  });
```

- **Filled:** background `rgb(21, 20, 20)`, white text.
- **Outlined:** clear background, `rgb(118, 117, 116)` line (a `Button` draws it as its `outline`, an
  `IconButton` as its `border`), text `rgb(21, 20, 20)`.
- Only payment buttons may show `rgb(47, 93, 255)`.
- `TextButton`s appear in the list too, with their text colour as "border". Skip them.

---

## Step 8: The billing toggle

This replaces the hand-built pill toggle and Save badge in
`WIX_BASE_PROJECT/docs/components/plan-upgrade-tab.md` (the "segmented control … Save badge lives
inside the Yearly pill" section). That doc predates odeditor; for an odeditor app this step wins.

```tsx
// PlanUpgradeTab/ui/cardHeader.tsx
import { type FC } from 'react';
import { SegmentedToggle, Text } from '@wix/design-system';
import { styles } from './styles/cardHeader';

interface Props {
  plansLoading: boolean;
  hasYearlyOption: boolean;
  isYearly: boolean;
  onSetYearly: (value: boolean) => void;
}

/**
 * The Monthly/Yearly switch is the Calendly app's, exactly: a plain WDS
 * `SegmentedToggle`, medium, in a 240px slot, with no savings badge beside
 * "Yearly" (Tony, 2026-10-28). The theme draws it, so it matches every other
 * toggle on the page.
 */
const PricingCardHeader: FC<Props> = ({ plansLoading, hasYearlyOption, isYearly, onSetYearly }) => (
  <div style={styles.header}>
    <div style={styles.titleSection}>
      <Text weight="bold">Plans & Pricing</Text>
      <Text size="small" secondary>
        Choose the plan that fits your business.
      </Text>
    </div>

    {!plansLoading && hasYearlyOption && (
      <div style={styles.toggle}>
        <SegmentedToggle
          dataHook="billing-toggle"
          size="medium"
          selected={isYearly ? 'yearly' : 'monthly'}
          onClick={(_event, value) => onSetYearly(value === 'yearly')}
        >
          <SegmentedToggle.Button value="monthly">Monthly</SegmentedToggle.Button>
          <SegmentedToggle.Button value="yearly">Yearly</SegmentedToggle.Button>
        </SegmentedToggle>
      </div>
    )}
  </div>
);

export default PricingCardHeader;
```

```ts
// PlanUpgradeTab/ui/styles/cardHeader.ts: keep the app's header/titleSection, drop the pill styles
/** Calendly's slot: wide enough that both segments read as equals. */
toggle: { minWidth: 240 } as CSSProperties,
```

Then:

- Delete the `savingsPercent` prop from the header and stop passing it in `PlanUpgradeTab/index.tsx`.
  The `savingsPercent` field on `PricingTier` can stay; nothing renders it now.
- Delete the old `pillToggle` / `pill` / `saveBadge` styles.
- Keep `useState(true)` (Yearly by default) and `isYearly = yearlySelected && hasYearlyOption`.
- **Don't** touch "Save N%" text in a Dev Center **sale** banner. That is the sale's own offer, not
  the billing toggle.

---

## Step 9: Verify

1. `npm run typecheck`: 0 errors.
2. `npm run build`.
3. The leftover sweep: nothing in `src` may use `THEME.purple` or `GRADIENT.brand`, or import
   `styles.global.css` (comments that mention it are fine). Any old hex still in the Step 3 grep must be on the "leave alone" list. In Portfolio the
   only hits left are `shared/ratePopup.ts` (a handed guide) and the constants comment that says
   "was #116DFF".
4. **Tests that pin old colours fail by design.** Search `tests/` for `rgb(17, 109, 255)`, `116DFF`,
   `rgb(147, 51, 234)` (purple) and `9333EA`, and update each to the new value (`rgb(47, 93, 255)`).
   Check each failure first: confirm it is a pinned colour before rewriting the assertion.
5. Run every suite (engine, backend, e2e).
6. Add an e2e flow for the toggle. This is Portfolio's (`tests/e2e/manage.test.mjs`); adapt the seeding
   and navigation helpers to the app's harness:

   ```js
   [
     'Plans: the Monthly/Yearly switch is the Calendly one — a WDS toggle, no savings badge',
     async (p) => {
       await seed({ count: 1 });
       await dash(p);
       await dashReady(p);
       await p.click('button', 'Plan & Upgrade', { exact: true });
       await p.waitFor(() => /Plans & Pricing/.test(document.body.innerText) && /billed yearly/.test(document.body.innerText), { label: 'the pricing cards' });

       const toggle = await p.eval(() => {
         const box = document.querySelector('[data-hook="billing-toggle"]');
         return {
           found: box?.getAttribute('role') === 'radiogroup',
           labels: box ? [...box.querySelectorAll('button')].map((b) => b.innerText.trim()) : [],
           selected: box ? [...box.querySelectorAll('button')].find((b) => b.getAttribute('aria-checked') === 'true')?.innerText.trim() : null,
         };
       });
       assert.ok(toggle.found, 'a WDS SegmentedToggle, not a hand-built pill');
       assert.deepEqual(toggle.labels, ['Monthly', 'Yearly'], 'just the two words');
       assert.equal(toggle.selected, 'Yearly', 'on Yearly to start');
       assert.doesNotMatch(await p.text('body'), /save \d+%/i, 'and no savings badge anywhere');

       await p.click('button', 'Monthly', { exact: true });
       await p.waitFor(() => !/billed yearly/.test(document.body.innerText), { label: 'monthly prices' });
       assert.match(await p.text('body'), /\/month/, 'the paid cards quote per month');
     },
   ],
   ```

   If the app shows a sale banner on the Plans tab during this test, make the "no savings" check skip
   the banner.
7. Screenshot each dashboard tab and each panel tab, and compare them with the "before" set. Check:
   - every button and badge that involves payment is **blue**, and nothing is purple;
   - every other filled button is **black** and every outlined one has the grey-black outline
     (Step 7d), while Delete is still red;
   - hand-drawn cards have the same 16px corners as the WDS `Card`s beside them;
   - the collapsed header title is the same size as the full one;
   - the sticky preview sits 10px under the header bar;
   - greys look warm, with no leftover cool-blue grey borders next to WDS ones.

---

## Step 10: Write it down in the app

Add these three bullets under "The rules that are not obvious" in the app's `AGENTS.md`. They override the
older wording in `CLAUDE.md` ("import `styles.global.css` once") and blueprint §3.1/§3.2's purple:

```md
- **WDS theme = `odeditor`** (Wix's new Studio look, 2026-10-27): both roots import
  `@wix/design-system/styles-odeditor.global.css`, never `styles.global.css`. Colours come from
  `THEME` in `src/constants`, whose values are that theme's primitives — never a raw hex.
- Plan and payment surfaces take the theme's PREMIUM colour — which in odeditor is its blue, so
  `skin="premium"` buttons and badges are blue, exactly as the Calendly app does it (Tony,
  2026-10-28). Hand-drawn plan surfaces (crowns, pricing ring, plan chip, panel offer) use
  `THEME.premium*`, never a purple. Purple is retired from the UI.
- Every other button is BLACK (Tony, 2026-10-28): WDS `skin="dark"` when filled,
  `skin="dark" priority="secondary"` when outlined — the theme's own black and grey, never a
  hand-painted one. Delete stays `destructive`, a button on a photo `light`, a text link blue.
```

If the app has more than two WDS roots, change "both roots" to "every root".

---

## Step 11: Release

None of this reaches installed sites until it's released:

1. `npm run release` (it wraps `wix release`).
2. In the dashboard, go to **Apps → Manage Apps → the app → Update**.
3. Open the dashboard and the panel in a real Editor session, and check the panel's toggles and colours
   (see Step 1).

Don't commit; Tony commits himself.

---

## Appendix A: Token reference (WDS 1.330.2)

| Token | default theme | odeditor |
| --- | --- | --- |
| `--wds-color-blue-50` | `#0F62E6` | `#1C3FE5` |
| `--wds-color-blue-100` | `#116DFF` | `#2F5DFF` |
| `--wds-color-blue-200` | `#5999FF` | `#597DFF` |
| `--wds-color-blue-300` | `#A8CAFF` | `#ACBEFF` |
| `--wds-color-blue-400` | `#D6E6FE` | `#D5DFFF` |
| `--wds-color-blue-500` | `#E7F0FF` | `#EAEFFF` |
| `--wds-color-blue-600` | `#F4F7FF` | `#F5F7FF` |
| `--wds-color-black-100` | `#000624` | `#151414` |
| `--wds-color-black-200` | `#44485F` | `#383838` |
| `--wds-color-black-300` | `#595D70` | `#525150` |
| `--wds-color-black-400` | `#868AA5` | `#767574` |
| `--wds-color-black-500` | `#ACAFC4` | `#A8A6A5` |
| `--wds-color-black-600` | `#DFE5EB` | `#E8E7E7` |
| `--wds-color-black-700` | `#ECEFF3` | `#F0EFEF` |
| `--wds-color-black-750` | `#F6F7F9` | `#F8F6F6` |
| `--wds-color-green-100` | `#25A55A` | `#4B916D` |
| `--wds-color-green-500` | `#E1F4EB` | `#EFFAE5` |
| `--wds-color-red-100` | `#E62214` | `#DF3336` |
| `--wds-color-orange-100` | `#FE620F` | `#FF8044` |
| `--wds-color-fill-premium-primary` | purple-100 (`#9A27D5`) | blue-100 (`#2F5DFF`) |
| `--wds-color-fill-surface-premium` | purple-500 | blue-600 (`#F5F7FF`) |
| `--wds-color-border-premium-secondary` | purple-400 | blue-400 (`#D5DFFF`) |
| `--wds-color-text-premium` | purple-100 | blue-100 |
| `--wds-color-fill-surface-sunken` | black-700 | black-750 |
| `--wds-card-border-radius` | 8px | 16px |
| Button radius | pill | 8px (`--wds-border-radius-400`) |
| `--wds-shadow-surface-raised` | `--wds-shadow-200` | four 5%-black layers |
| `--wds-page-header-title-font-size` | heading-1 (28px) | heading-2 (24px) |
| `--wds-page-header-title-font-weight` | bold (700) | medium (500) |
| `--wds-color-fill-dark-primary` (a `dark` button) | black-100 (`#000624`) | black-100 (`#151414`) |
| `--wds-color-fill-dark-primary-hover` | black-200 (`#44485F`) | black-200 (`#383838`) |
| `--wds-color-border-dark-primary` (its outline) | black-400 (`#868AA5`) | black-400 (`#767574`) |

To check a value yourself: `grep -o -- "--wds-color-blue-100:[^;]*" node_modules/@wix/design-system/tokens-odeditor.global.css`
(swap in `tokens-default.global.css` for the old theme).

## Appendix B: Calendly reference points

All paths are under `~/Downloads/wix-calendly-integration-main (6)/wix-calendly-integration-main/src/`.

| What | Where |
| --- | --- |
| Dashboard root import | `extensions/dashboard/pages/my-page/my-page.tsx:33` |
| Panel root import | `site/widgets/custom-elements/calendly/panel.tsx:21` |
| Header actions (trial / premium / free badges, premium button) | `my-page.tsx` ~323–366 |
| Amber "go premium" stat tile + premium button | `my-page.tsx` ~645–688 |
| Amber free-trial banner + premium button | `my-page.tsx` ~822–850 |
| Billing `SegmentedToggle` in a 240px slot | `my-page.tsx` ~934–952 |
| Pricing cards (ring, badges, premium button) | `my-page.tsx` ~1010–1050 |
| Panel upgrade box on the premium-surface tokens | `panel.tsx` ~548–570 |
| More-apps row hover `#F8F9FB` | `extensions/dashboard/pages/my-page/components/MoreAppsCard.tsx:123` |

Canva adds one thing: a **dashboard modal** root that also imports the odeditor sheet,
`extensions/dashboard/modals/design-details/design-details.tsx:19`.

## Appendix C: Portfolio files that changed

All paths are under `~/Desktop/portfolio-&-case-studies/portfolio-case-studies/src/`.

| File | Change |
| --- | --- |
| `constants/index.ts` | `THEME` on odeditor values, `premium*` keys, `SURFACE_RADIUS` / `SURFACE_SHADOW`, `GRADIENT.blue` / `blueWash`; purple keys and the purple override removed |
| `extensions/dashboard/pages/portfolio/portfolio.tsx` | odeditor import; minimised title override on `var(--wds-page-header-title-*)` |
| `extensions/site/widgets/custom-elements/portfolio/panel/index.tsx` | odeditor import |
| `…/ui/previewChrome.tsx` + `ui/styles/preview.ts` | the device switch in a 128px slot (Step 5c) |
| `extensions/dashboard/pages/portfolio/ui/styles/editorShell.ts` | sticky preview 23 → 17; form/preview cards on `SURFACE_RADIUS` / `SURFACE_SHADOW`; body `THEME.surfaceSoft` |
| `…/PlanUpgradeTab/ui/cardHeader.tsx` + `styles/cardHeader.ts` | Calendly `SegmentedToggle`, no savings badge |
| `…/PlanUpgradeTab/index.tsx` | stopped passing `savingsPercent` |
| `…/PlanUpgradeTab/ui/styles/pricingTierCard.ts` | premium ring / border, `SURFACE_RADIUS`, wash removed |
| `…/ui/styles/planChip.ts` | paid state on premium blue |
| `…/panel/ui/upgradeBanner.tsx` + `styles/upgradeBanner.ts` | premium-surface tokens, WDS premium button |
| `…/CurrentPlanCard/styles`, `ui/styles/statCard.ts`, `editorSection.ts`, `table.ts`, `ManageTab/ui/styles/emptyState.ts` | `SURFACE_RADIUS` + `THEME` keys |
| The rest of `ui/styles/*` and `panel/**/styles/*` (`tabBar`, `pickers`, `controls`, `projectList`, `quickAddProject`, `noticeSkeleton`, `panelSkeleton`, `titleSection`, `panel`, `emptyPanel`, `nextStepsModal`, `photoErrand`, `coverField`, `shimmer`) | raw hex → `THEME` keys |
| `…/portfolio.tsx`, `ManageTab/ui/projectsTable.tsx`, `ManageTab/ui/emptyState.tsx`, `ManageTab/ui/nextStepsModal.tsx`, `ManageTab/ProjectEditor/index.tsx`, `…/ui/coverField.tsx`, `…/ui/categoryField.tsx`, `ui/photoErrand.tsx`, `ui/errorBoundary.tsx`, `HowToUseTab/index.tsx`, `MoreAppsByUs/index.tsx`, `PlanUpgradeTab/ui/pricingTierCard.tsx`, `tour/TourStop.tsx`, `tour/ReplayButton.tsx` | Buttons → `skin="dark"` (filled) or `skin="dark" priority="secondary"` (outlined, and the old `inverted`) |
| `ManageTab/ui/projectRow.tsx`, `shared/coverFramer/ui/coverFramer.tsx` | `IconButton`s → `skin="dark" priority="secondary"` |
| `…/ui/galleryField.tsx` | the Remove button on a thumbnail → `skin="light"` |
| `ui/upgradeModal.tsx`, `ui/deleteModal.tsx`, `ManageTab/index.tsx`, `ManageTab/ProjectEditor/index.tsx` | modal second buttons → `secondaryButtonProps={{ skin: 'dark' }}` |
| `…/panel/ProjectsTab.tsx`, `…/panel/ui/quickAddProject.tsx`; `…/panel/ui/styles/emptyPanel.ts` | panel buttons → `dark`; the hand-built "add" button → `THEME.ink` |
| `tests/e2e/manage.test.mjs` | the billing-toggle flow (Step 9) |
| `../AGENTS.md` | the three bullets (Step 10) |
