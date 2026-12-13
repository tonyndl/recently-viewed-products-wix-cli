# GuideJar Integration Guide

How to add a GuideJar interactive-guide embed to any of our Wix apps. **Read this before adding a new GuideJar embed anywhere** — which pattern to follow depends entirely on the project's dashboard architecture, so start with Step 0.

This file is self-contained: it includes the full skill instructions, the full "How to Use" tab component doc, and both reference implementations in-line, so it can be read and used without access to any other project.

---

## Step 0: Identify the project's dashboard architecture

Two different dashboard architectures exist across our apps. Check these signals before writing any code:

| Signal | Pattern A — Wix CLI (Tabs + i18n) | Pattern B — Self-hosted (Sidebar) |
|---|---|---|
| Dashboard nav | `Tabs` component — 3 tabs: Manage / Plan & Upgrade / How to Use | `Sidebar` component — multi-page nav that includes a dedicated **Support** page |
| Strings | `t('key')` via `src/intl/messages/*.json` (17 locales) | Hardcoded English strings directly in JSX — no i18n |
| Extra backend | None beyond Wix's own Astro/Velo backend | Its own service, e.g. a `sync-worker/` Cloudflare Worker, OAuth against a third-party API |
| Examples | Current `wix-base-project` template; older instance: `wix-import-export-update`, `before-after-slider` | `pipedrive-crm-integration`, `wix-hubspot-integration` |

Quick check:
```bash
find src -iname intl -o -iname messages          # non-empty  → Pattern A
grep -rl "Sidebar" src/extensions/dashboard/pages */*.tsx   # match     → Pattern B
```

---

## Pattern A — Wix CLI apps: put it in the "How to Use" tab (Help)

Adds two new Card sections to the **existing** "How to Use" tab in a Wix CLI dashboard page: an embedded interactive guide (iframe) and a collapsible FAQ accordion.

### Prerequisites

You MUST have:
1. **GuideJar embed URL** — the `src` for the iframe
2. **FAQ content** — questions and answers specific to the app (or generate them based on the app's features)

### Implementation Steps

#### Step 1: Add `Accordion` to WDS imports

In the dashboard page file (usually `src/dashboard/pages/page.tsx`, or the page's `HowToUseTab/index.tsx`), add `Accordion` to the `@wix/design-system` import if not already present.

#### Step 2: Insert cards BEFORE the existing "How to Use" content

Find the How to Use tab section (look for `howToUse` in the tab/dashboardTab condition, or `activeTab === 2`). Insert two new `<Cell span={12}>` blocks (or plain `<Card>`s if not using a `Layout`/`Cell` grid) **before** the existing steps card.

**Card 1: Interactive Guide (iframe)**

```jsx
<Cell span={12}>
  <Card>
    <Card.Header title={t("guide.title")} subtitle={t("guide.subtitle")} />
    <Card.Divider />
    <Card.Content>
      <div style={{ position: 'relative', height: 0, width: '100%', overflow: 'hidden', zIndex: 0, borderRadius: '6px', boxSizing: 'border-box', paddingBottom: 'calc(54.06666667% + 32px)' }}>
        <iframe
          src="GUIDEJAR_EMBED_URL_HERE"
          width="100%"
          height="100%"
          style={{ position: 'absolute', inset: 0 }}
          allowFullScreen
          frameBorder="0"
        />
      </div>
    </Card.Content>
  </Card>
</Cell>
```

**CRITICAL**: Use `zIndex: 0`, never `99999` — high z-index covers the dashboard sticky header.

**Card 2: FAQ Accordion**

```jsx
<Cell span={12}>
  <Card>
    <Card.Header title={t("faq.title")} />
    <Card.Divider />
    <Card.Content>
      <Accordion
        multiple
        size="small"
        items={Array.from({ length: N }, (_, i) => ({
          title: t(`faq.q${i + 1}`),
          children: <Text size="small" secondary>{t(`faq.a${i + 1}`)}</Text>,
        }))}
      />
    </Card.Content>
  </Card>
</Cell>
```

Replace `N` with the number of FAQ items.

#### Step 3: Add translation keys to ALL locale files

Add these keys to every JSON file in `src/intl/messages/`:

```
guide.title    — "Interactive Guide" (translated)
guide.subtitle — "Follow along step by step" (translated)
faq.title      — "Frequently Asked Questions" (translated)
faq.q1 – faq.qN — Question text (translated)
faq.a1 – faq.aN — Answer text (translated)
```

**Translation reference table**

| Key | en | da | de | es | fr | he |
|-----|----|----|----|----|----|----|
| guide.title | Interactive Guide | Interaktiv guide | Interaktive Anleitung | Guía interactiva | Guide interactif | מדריך אינטראקטיבי |
| guide.subtitle | Follow along step by step | Følg med trin for trin | Schritt für Schritt folgen | Sigue el proceso paso a paso | Suivez les étapes une par une | עקוב צעד אחר צעד |
| faq.title | Frequently Asked Questions | Ofte stillede spørgsmål | Häufig gestellte Fragen | Preguntas frecuentes | Questions fréquemment posées | שאלות נפוצות |

| Key | it | ja | ko | nl | pl | pt |
|-----|----|----|----|----|----|----|
| guide.title | Guida interattiva | インタラクティブガイド | 인터랙티브 가이드 | Interactieve gids | Interaktywny przewodnik | Guia interativo |
| guide.subtitle | Segui passo dopo passo | ステップごとに進めましょう | 단계별로 따라하세요 | Volg stap voor stap | Śledź krok po kroku | Acompanhe passo a passo |
| faq.title | Domande frequenti | よくある質問 | 자주 묻는 질문 | Veelgestelde vragen | Często zadawane pytania | Perguntas frequentes |

| Key | ru | th | tr | uk | zh |
|-----|----|----|----|----|-----|
| guide.title | Интерактивное руководство | คู่มือแบบอินเทอร์แอคทีฟ | Etkileşimli Kılavuz | Інтерактивний посібник | 互动指南 |
| guide.subtitle | Следуйте шаг за шагом | ทำตามทีละขั้นตอน | Adım adım takip edin | Слідкуйте крок за кроком | 一步步跟着操作 |
| faq.title | Часто задаваемые вопросы | คำถามที่พบบ่อย | Sıkça Sorulan Sorular | Часті запитання | 常见问题 |

FAQ questions and answers (`faq.q1`–`faq.qN`, `faq.a1`–`faq.aN`) must be translated to all 17 locales. Write them specific to the app's actual features.

#### Step 4: Validate JSON

After editing all locale files, verify they parse correctly:

```bash
for f in src/intl/messages/*.json; do python3 -c "import json; json.load(open('$f'))" 2>&1 && echo "$f: OK" || echo "$f: FAILED"; done
```

### Critical Rules

1. **zh.json quoting**: Never use Chinese curly quotes `“...”` inside JSON string values — they break the JSON parser. Use corner brackets `「...」` instead.
2. **z-index**: Always `0` on the iframe wrapper, never `99999`.
3. **FAQ accuracy**: Questions and answers must reflect the app's real features. Read the dashboard page code to understand what the app does before writing FAQ content. Don't use generic filler.
4. **All locales**: The app supports 17 locales (da, de, en, es, fr, he, it, ja, ko, nl, pl, pt, ru, th, tr, uk, zh). Every key must exist in every file.
5. **Use `t()` for all strings**: Never hardcode text in JSX. Always use translation keys via `t()`.

### The "How to Use" tab component, in full

For apps built from scratch off the `wix-base-project` template, the "How to Use" tab (`HowToUseTab/index.tsx`) doesn't have i18n wired in yet by default — it looks like this before you add the guide/FAQ. Use this as the starting point, then apply Steps 1–4 above (converting the hardcoded strings shown here to `t()` calls backed by locale JSON, per the app's actual i18n setup).

File structure:
```
HowToUseTab/
  index.tsx
  styles/
    index.ts       (optional — only needed if you add custom layout styles)
```

`index.tsx` — replace `FAQ_ITEMS` with questions and answers relevant to your app, and update the support email:

```tsx
import { type FC } from 'react';
import {
  Box,
  Text,
  Heading,
  Card,
  Accordion,
  Button,
  accordionItemBuilder,
} from '@wix/design-system';
import * as Icons from '@wix/wix-ui-icons-common';

// ─── Replace with your app's Q&A ─────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    title: 'How do I add a new item?',
    answer:
      'Click the "+ Add Item" button at the top of the Manage Items tab. Fill in the required fields and click Save.',
  },
  {
    title: 'How many items can I have on the free plan?',
    answer:
      'The free plan allows up to [N] items. Upgrade to Premium to add unlimited items.',
  },
  {
    title: 'How do I display items on my website?',
    answer:
      'Add the widget to any page in your Wix Editor. Once placed, it stays in sync with your items automatically.',
  },
  {
    title: 'Can I edit or delete existing items?',
    answer:
      'Yes. Each item has an Edit (pencil) and a Delete (trash) button. Edits are saved immediately.',
  },
  {
    title: 'Why are my items not showing on my site?',
    answer:
      'Make sure you have placed the widget on your page in the Wix Editor and published your site.',
  },
  {
    title: 'What do I get with the Premium plan?',
    answer:
      'Premium removes the item limit, removes the watermark, and unlocks priority support.',
  },
];

// ─── Replace with your support email ─────────────────────────────────────────
const SUPPORT_EMAIL = 'support@yourdomain.com';

// ─── Optional: paste your GuideJar (or similar) embed URL here ───────────────
// const GUIDE_EMBED_URL = 'https://app.guidejar.com/embed/YOUR_ID';
// ─────────────────────────────────────────────────────────────────────────────

export const HowToUseTab: FC = () => (
  <Box direction="vertical" gap="SP5" marginTop="SP5">

    {/* Optional interactive guide — uncomment once you have an embed URL */}
    {/*
    <Card>
      <Card.Header
        title={<Heading size="small">Interactive Guide</Heading>}
        subtitle="Follow along step by step"
      />
      <Card.Divider />
      <Card.Content>
        <div
          style={{
            position: 'relative',
            height: 0,
            width: '100%',
            overflow: 'hidden',
            borderRadius: '6px',
            paddingBottom: 'calc(54.07% + 32px)',
          }}
        >
          <iframe
            src={GUIDE_EMBED_URL}
            width="100%"
            height="100%"
            style={{ position: 'absolute', inset: 0 }}
            allowFullScreen
            frameBorder="0"
            title="Interactive Guide"
          />
        </div>
      </Card.Content>
    </Card>
    */}

    {/* FAQ Accordion */}
    <Card>
      <Card.Header
        title={<Heading size="small">Frequently Asked Questions</Heading>}
      />
      <Card.Divider />
      <Card.Content>
        <Accordion
          multiple
          size="small"
          items={FAQ_ITEMS.map(({ title, answer }) =>
            accordionItemBuilder({
              title,
              children: (
                <Text size="small" secondary>
                  {answer}
                </Text>
              ),
            }),
          )}
        />
      </Card.Content>
    </Card>

    {/* Help / contact card */}
    <Card>
      <Card.Content>
        <Box direction="horizontal" verticalAlign="middle" gap="12px">
          <Icons.ChatFilled style={{ flexShrink: 0, width: 20, height: 20 }} />
          <Box flex="1" direction="vertical" gap="2px">
            <Text size="small" weight="bold">Need Help?</Text>
            <Text size="tiny" secondary>
              Having trouble? Our support team is here to help.
            </Text>
          </Box>
          <Button
            size="small"
            priority="secondary"
            as="a"
            href={`mailto:${SUPPORT_EMAIL}`}
            prefixIcon={<Icons.Email />}
          >
            {SUPPORT_EMAIL}
          </Button>
        </Box>
      </Card.Content>
    </Card>
  </Box>
);
```

Wiring in the dashboard page:

```tsx
import { HowToUseTab } from './HowToUseTab';

{activeTab === 2 && <HowToUseTab />}
```

### Reference implementation: `wix-frequently-asked-questions`

A real Pattern-A app with the guide and FAQ already wired in (predates the i18n requirement, so strings here are hardcoded — structurally identical to what Steps 1–4 above produce once you swap in `t()` calls). This is `HowToUseTab.tsx` from that app's `faq-manager` dashboard page, in full:

```tsx
import { type FC } from 'react';
import {
  Box,
  Text,
  Heading,
  Card,
  Accordion,
  Button,
  accordionItemBuilder,
} from '@wix/design-system';
import * as Icons from '@wix/wix-ui-icons-common';

const GUIDEJAR_EMBED_URL =
  'https://www.guidejar.com/embed/f149061e-6adf-4280-ae5a-3ae7bd42d066?type=1&controls=on&skipIntro=false';

const FAQ_ITEMS = [
  {
    title: 'How do I open the FAQ Manager?',
    answer:
      'From your Wix Dashboard, go to Apps and open the Frequently Asked Questions app. You\'ll land directly on the FAQ Manager where you can view and manage all your FAQs.',
  },
  {
    title: 'How do I add a new FAQ?',
    answer:
      'Click the "+ Add FAQ" button at the top of the Manage FAQs tab. Fill in a question and answer, then click Save. Your FAQ will appear on your site immediately.',
  },
  {
    title: 'How do I edit or delete an existing FAQ?',
    answer:
      'Each FAQ in the list has an Edit (pencil) and a Delete (trash) button. Edits are saved immediately and reflected on your site. Deleting will ask for confirmation first.',
  },
  {
    title: 'How do I add the FAQ widget to my website?',
    answer:
      'Open the Wix Editor, click Add Elements, and search for "FAQ". Drag the FAQ widget onto any page. It automatically syncs with the FAQs you manage in this dashboard — no extra steps needed.',
  },
  {
    title: 'How do I customise how the widget looks?',
    answer:
      'Select the FAQ widget in the Wix Editor and open its Settings panel. You can adjust colours, fonts, layout, and behaviour from there. Changes are previewed in real time.',
  },
  {
    title: 'Why are my FAQs not showing on my site?',
    answer:
      'Make sure you have placed the FAQ widget on your page in the Wix Editor and published your site. If the widget is present but empty, check that your FAQs are saved and that the app is correctly installed.',
  },
  {
    title: 'How many FAQs can I have on the free plan?',
    answer:
      'The free plan allows up to 3 FAQs. Upgrade to Premium to add unlimited FAQs and remove the watermark from your widget.',
  },
  {
    title: 'What do I get with the Premium plan?',
    answer:
      'Premium removes the FAQ limit (from 3 to unlimited), removes the watermark from the widget, and unlocks priority support.',
  },
];

export const HowToUseTab: FC = () => (
  <Box direction="vertical" gap="SP5" marginTop="SP5">
    {/* Interactive Guide */}
    <Card>
      <Card.Header
        title={<Heading size="small">Interactive Guide</Heading>}
        subtitle="Follow along step by step"
      />
      <Card.Divider />
      <Card.Content>
        <div
          style={{
            position: 'relative',
            height: 0,
            width: '100%',
            overflow: 'hidden',
            zIndex: 0,
            borderRadius: '6px',
            boxSizing: 'border-box',
            paddingBottom: 'calc(54.06250000% + 32px)',
          }}
        >
          <iframe
            src={GUIDEJAR_EMBED_URL}
            width="100%"
            height="100%"
            style={{ position: 'absolute', inset: 0 }}
            allowFullScreen
            frameBorder="0"
            title="Interactive Guide"
          />
        </div>
      </Card.Content>
    </Card>

    {/* FAQ Accordion */}
    <Card>
      <Card.Header
        title={<Heading size="small">Frequently Asked Questions</Heading>}
      />
      <Card.Divider />
      <Card.Content>
        <Accordion
          multiple
          size="small"
          items={FAQ_ITEMS.map(({ title, answer }) =>
            accordionItemBuilder({
              title,
              children: (
                <Text size="small" secondary>
                  {answer}
                </Text>
              ),
            }),
          )}
        />
      </Card.Content>
    </Card>

    {/* Help Card */}
    <Card>
      <Card.Content>
        <Box direction="horizontal" verticalAlign="middle" gap="12px">
          <Icons.ChatFilled style={{ flexShrink: 0, width: 20, height: 20 }} />
          <Box flex="1" direction="vertical" gap="2px">
            <Text size="small" weight="bold">
              Need Help?
            </Text>
            <Text size="tiny" secondary>
              Having trouble? Our support team is here to help.
            </Text>
          </Box>
          <Button
            size="small"
            priority="secondary"
            as="a"
            href="mailto:apps-support@prpl.io"
            prefixIcon={<Icons.Email />}
          >
            apps-support@prpl.io
          </Button>
        </Box>
      </Card.Content>
    </Card>
  </Box>
);
```

---

## Pattern B — Self-hosted apps: put it in the Support page

- **Placement**: a new `Card`, first on the page — above the "Frequently Asked Questions" `Card`, before the "Still need help?" contact `Card`.
- **No i18n** — these apps hardcode English strings directly in JSX, consistent with the rest of the page. Do not introduce `t()`/`intl` here just for this embed.

### Copy-paste starting point

```tsx
const GUIDEJAR_EMBED_URL =
  'https://www.guidejar.com/embed/<GUIDE_ID>?type=1&controls=on&skipIntro=false';

// First Card on the Support page, above the FAQ accordion Card:
<Card>
  <Card.Header title="Interactive Guide" subtitle="Follow along step by step" />
  <Card.Divider />
  <Card.Content>
    <div
      style={{
        position: 'relative',
        height: 0,
        width: '100%',
        overflow: 'hidden',
        zIndex: 0,
        borderRadius: '6px',
        boxSizing: 'border-box',
        paddingBottom: 'calc(54.0625% + 32px)', // ← this guide's own percentage, see "Shared rules" below
      }}
    >
      <iframe
        src={GUIDEJAR_EMBED_URL}
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0 }}
        allowFullScreen
        frameBorder="0"
        title="Interactive Guide"
      />
    </div>
  </Card.Content>
</Card>
```

### Reference implementation: `pipedrive-crm-integration`

The pattern above was extracted from this app's `SupportPage.tsx`. Full file, in full (it also demonstrates a hand-rolled FAQ accordion and contact card, useful if a self-hosted app doesn't already have `Accordion` wired in from `@wix/design-system`):

```tsx
import type { FC } from 'react';
import { useState } from 'react';
import { Box, Card, Cell, Layout, Text } from '@wix/design-system';
import { trackEvent } from '../utils/trackEvent';

const SUPPORT_EMAIL = 'apps-support@prpl.io';

const GUIDEJAR_EMBED_URL =
  'https://www.guidejar.com/embed/3222665a-a695-4a5b-8a59-70c3b3c1ae9d?type=1&controls=on&skipIntro=false';

const FAQ_ITEMS = [
  {
    question: 'What is the Pipedrive app used for?',
    answer:
      'The Pipedrive app connects your Wix site forms directly to your Pipedrive CRM account. It automatically captures lead information from your contact forms and sends it to your sales pipeline without manual data entry. This ensures your sales team can follow up with potential customers immediately, helping you close deals faster and grow your business efficiently.',
  },
  {
    question: 'How can this CRM integration help improve my business growth?',
    answer:
      'This integration helps your business grow by centralizing all your customer interactions and lead data in one professional platform. By automating the transfer of information from Wix to Pipedrive, you reduce the risk of losing leads and ensure every visitor inquiry is tracked. Having a structured sales process builds trust with your prospects because you can provide consistent and timely responses to their needs.',
  },
  {
    question: 'Does using a professional CRM like Pipedrive increase customer confidence?',
    answer:
      'Yes. Using a dedicated CRM allows you to maintain detailed records of customer preferences and past interactions, which leads to more personalized service. When you respond to inquiries with specific knowledge of their history, customers feel valued and confident in your brand\'s professionalism. Better customer relationships lead to higher conversion rates and increased brand loyalty over time.',
  },
  {
    question: 'Can I use this app to better manage my sales conversions?',
    answer:
      'Yes. The app allows you to track exactly where your website leads are coming from and how they move through your sales funnel. You can view lead data alongside your sales activities in Pipedrive to identify which marketing efforts are resulting in actual sales. This clarity helps you focus your time on the most promising opportunities and refine your website strategy to maximize revenue.',
  },
  {
    question: 'Will this integration help me maintain a consistent brand experience?',
    answer:
      'Yes. By ensuring that lead data is handled quickly and accurately, your brand appears organized and reliable to every new visitor. The integration removes the lag time between a form submission and a sales follow-up, which is a key part of your brand\'s professional image. Providing a fast and relevant response to inquiries reinforces your site\'s credibility and makes a strong first impression on potential clients.',
  },
  {
    question: 'Do I need a Pipedrive account to use this app?',
    answer:
      'Yes. You must have an active Pipedrive account to connect your Wix website and sync your data. The app acts as a bridge between your site and your CRM, so a destination for your lead data is required. You can sign up for a Pipedrive account on their official website before you start the connection process in your Wix dashboard.',
  },
  {
    question: 'How do I connect my Pipedrive account to my Wix site?',
    answer:
      'You connect your account by opening the app settings in your Wix dashboard and entering your Pipedrive API token. This secure token allows Wix to communicate safely with your specific CRM pipeline and transfer form submissions. Once you save the API settings and authorize the connection, your lead data will begin syncing automatically.',
  },
  {
    question: 'Can I choose which Wix forms sync with Pipedrive?',
    answer:
      'Yes. You can configure specific mapping rules within the app settings to determine which form fields correspond to Pipedrive fields. You simply select the form you want to track and match the visitor\'s input, like their email or phone number, to the appropriate CRM category. This customization ensures that your sales team receives exactly the information they need to start a conversation.',
  },
  {
    question: 'What should I do if my leads are not appearing in Pipedrive?',
    answer:
      'You should first verify that your Pipedrive API token is still valid and that you have published your website after making changes. A common cause for syncing issues is an expired connection or a form that has not been properly mapped to a Pipedrive deal. If the issue persists, try disconnecting and reconnecting your account within the app settings to refresh the integration.',
  },
  {
    question: 'Is the Pipedrive integration mobile-friendly?',
    answer:
      'Yes. The integration works entirely in the background, so it does not affect how your website looks or functions on mobile devices. Whether a visitor fills out a form on their phone or a desktop, the data is captured and sent to your CRM in the same way. You can then manage these leads on the go using the Pipedrive mobile app, ensuring you never miss an opportunity while away from your desk.',
  },
];

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
  </svg>
);

const EmailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="#08A742">
    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
  </svg>
);

const SupportPage: FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(SUPPORT_EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      void trackEvent('copy_email_address_clicked', 'support_page');
    });
  };

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <div
      style={{
        padding: '20px 32px',
        background: '#f4f5f7',
        minHeight: '100%',
        boxSizing: 'border-box',
      }}
    >
      <Layout>
        <Cell span={12}>
          <Box direction="vertical" gap="SP4">
            <Card>
              <Card.Header title="Interactive Guide" subtitle="Follow along step by step" />
              <Card.Divider />
              <Card.Content>
                <div
                  style={{
                    position: 'relative',
                    height: 0,
                    width: '100%',
                    overflow: 'hidden',
                    zIndex: 0,
                    borderRadius: '6px',
                    boxSizing: 'border-box',
                    paddingBottom: 'calc(54.06250000% + 32px)',
                  }}
                >
                  <iframe
                    src={GUIDEJAR_EMBED_URL}
                    width="100%"
                    height="100%"
                    style={{ position: 'absolute', inset: 0 }}
                    allowFullScreen
                    frameBorder="0"
                    title="Interactive Guide"
                  />
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header title="Frequently Asked Questions" />
              <Card.Divider />
              <Card.Content>
                {FAQ_ITEMS.map((item, i) => (
                  <div key={i}>
                    <button
                      onClick={() => toggle(i)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px 0',
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                        gap: 12,
                      }}
                    >
                      <Text weight={openIndex === i ? 'bold' : 'normal'}>
                        {item.question}
                      </Text>
                      <div
                        style={{
                          flexShrink: 0,
                          color: openIndex === i ? '#08A742' : '#667085',
                          transform: openIndex === i ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease, color 0.15s ease',
                          display: 'flex',
                        }}
                      >
                        <ChevronDown />
                      </div>
                    </button>

                    {openIndex === i && (
                      <div
                        style={{
                          paddingBottom: 16,
                          paddingLeft: 12,
                          borderLeft: '3px solid #a8c4f5',
                          marginBottom: 4,
                        }}
                      >
                        <Text secondary size="small">
                          {item.answer}
                        </Text>
                      </div>
                    )}

                    {i < FAQ_ITEMS.length - 1 && (
                      <div style={{ height: 1, background: '#f0f4f7' }} />
                    )}
                  </div>
                ))}
              </Card.Content>
            </Card>

            <Card>
              <Card.Content>
                <Box direction="vertical" align="center" padding="SP4" gap="SP2">
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: '#f0faf3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <EmailIcon />
                  </div>
                  <Box direction="vertical" align="center" gap="SP1">
                    <Text weight="bold" size="medium">Still need help?</Text>
                    <Text secondary>
                      Our support team is ready to assist you with any questions or issues.
                    </Text>
                  </Box>
                  <Box direction="vertical" align="center" gap="SP2">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 16px',
                        borderRadius: 8,
                        background: '#f4f5f7',
                        border: '1px solid #e8ecf1',
                      }}
                    >
                      <Text size="small" secondary>{SUPPORT_EMAIL}</Text>
                    </div>
                    <button
                      onClick={copyEmail}
                      style={{
                        padding: '10px 28px',
                        background: copied
                          ? 'linear-gradient(135deg, #08A742 0%, #067333 100%)'
                          : 'linear-gradient(135deg, #08A742 0%, #067333 100%)',
                        border: 'none',
                        borderRadius: 8,
                        cursor: 'pointer',
                        transition: 'opacity 0.15s ease, background 0.2s ease',
                        minWidth: 160,
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                    >
                      <Text size="small" weight="bold" light>
                        {copied ? '✓ Email Copied!' : 'Copy Email Address'}
                      </Text>
                    </button>
                  </Box>
                </Box>
              </Card.Content>
            </Card>
          </Box>
        </Cell>
      </Layout>
    </div>
  );
};

export default SupportPage;
```

Note: `trackEvent` above is this app's own analytics helper (`../utils/trackEvent`) — it's unrelated to the GuideJar embed itself and can be dropped or replaced with your own analytics call (or removed entirely) when adapting this file elsewhere.

---

## Shared rules (both patterns)

- **Getting the embed URL + aspect ratio**: open the guide in GuideJar → Share/Embed → copy the generated `<iframe>` snippet. Pull the `src` and the `padding-bottom` percentage out of it — that percentage encodes *this specific* recording's aspect ratio. Never reuse another guide's percentage; a mismatched ratio letterboxes or crops the video.
- Always set `title="Interactive Guide"` on the `iframe` for accessibility.
- Always include `allowFullScreen` and `frameBorder="0"`.
- Always set `zIndex: 0` on the wrapper `div` — a higher value covers the dashboard's sticky header.
- Treat the guide ID and query params (`type=1&controls=on&skipIntro=false`) as a hardcoded constant, same as every existing reference implementation. Don't build a props/config API for it unless a page genuinely needs more than one embed.
- Don't add `sandbox`, `referrerPolicy`, or `loading` attributes unless there's a concrete reason — no reference implementation uses them.
