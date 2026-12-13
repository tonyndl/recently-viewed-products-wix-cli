/**
 * Purple's published App Market apps, used by the dashboard's cross-sell card.
 *
 * Maintained by hand — Wix has no API to list apps by developer. Calendly
 * Integration itself is excluded from the catalog.
 */

export type AppCategory =
  | 'social'
  | 'media'
  | 'utility'
  | 'commerce'
  | 'payments';

export interface CrossSellApp {
  id: string;
  name: string;
  description: string;
  category: AppCategory;
}

export const CROSS_SELL_APPS: CrossSellApp[] = [
  {
    id: 'a5dd7ce8-07c2-4251-8d58-9657c1a43163',
    name: 'Instagram Feed',
    description: 'Show your Instagram posts on any page.',
    category: 'social',
  },
  {
    id: '24a93a9f-f0b2-49a4-848c-0aa722d975c6',
    name: 'Facebook Feed',
    description: 'Show your Facebook posts on any page.',
    category: 'social',
  },
  {
    id: '5aeab350-93ac-47b6-a875-c9cbdbde2353',
    name: 'LinkedIn Feed',
    description: 'Share company updates straight from LinkedIn.',
    category: 'social',
  },
  {
    id: 'd90b499e-144b-4c69-bbbb-ee405703dd3c',
    name: 'WhatsApp Button',
    description: 'Let visitors start a chat in one tap.',
    category: 'social',
  },
  {
    id: '3f131caa-4be2-41c4-a70f-9c4dbff99e47',
    name: 'AI Chat Agent',
    description: 'Add an AI chat assistant to answer visitors on your site.',
    category: 'social',
  },
  {
    id: 'd56b3e1d-2137-413a-8bf7-18358d3b4a4e',
    name: 'TikTok Feed',
    description: 'Show your TikTok videos on any page.',
    category: 'social',
  },
  {
    id: 'pinterest-board-feed',
    name: 'Pinterest Board Feed',
    description: 'Show Pinterest boards beautifully on your site.',
    category: 'social',
  },
  {
    id: '6ec128cd-8605-4359-99b9-a6e31765226e',
    name: 'Gallery Slider',
    description: 'Build responsive image sliders and carousels.',
    category: 'media',
  },
  {
    id: '8460c1ee-af25-4935-b5f0-26fc376157da',
    name: 'Canva Design Importer',
    description: 'Bring Canva designs straight into your site.',
    category: 'media',
  },
  {
    id: '88b3ec5f-bb30-4227-8d7b-fb4fe690683d',
    name: 'Dropbox Viewer',
    description: 'Display Dropbox files without downloads.',
    category: 'media',
  },
  {
    id: 'c70c15be-7a96-4c76-984e-74e20271f510',
    name: 'Share OneDrive Content',
    description: 'Embed OneDrive documents on your pages.',
    category: 'media',
  },
  {
    id: '6d396a1f-1145-4feb-9531-3b520ab4389e',
    name: 'Share Google Drive Content',
    description: 'Display Drive files directly on your site.',
    category: 'media',
  },
  {
    id: '300fe3c1-da96-4566-8f2a-064fbf26786f',
    name: 'Google Sheets Table Viewer',
    description: 'Turn a spreadsheet into a live table.',
    category: 'media',
  },
  {
    id: '69ffc48f-59e5-4301-a4dd-f7f67410a1b9',
    name: 'Back to Top Button',
    description: 'Add a smooth scroll-to-top control.',
    category: 'utility',
  },
  {
    id: 'ce829d74-d8e7-4ea8-a42e-6d6dee21758d',
    name: 'Password Protect Site Page',
    description: 'Lock any page behind a password.',
    category: 'utility',
  },
  {
    id: '8ebd4dcf-d233-4607-ae22-a521e4408607',
    name: 'Google Event Calendar',
    description: 'Show Google Calendar events on your site.',
    category: 'utility',
  },
  {
    id: 'e951a04f-2257-41a4-9d1a-1414c3bac3cd',
    name: 'Age Verification',
    description: 'Add a customizable age gate to any page.',
    category: 'utility',
  },
  {
    id: 'a3206be4-3bf6-43e1-b4cf-3b5e6bf9e42a',
    name: 'Google reCAPTCHA',
    description: 'Block bots and spam with Google reCAPTCHA v3.',
    category: 'utility',
  },
  {
    id: 'e81fbb6c-7cd3-4666-9e33-de9c1fe5b22e',
    name: 'Mega Menus Builder',
    description: 'Build pro desktop and mobile mega menus.',
    category: 'utility',
  },
  {
    id: 'dd2b43ee-f3e5-4ca2-bb87-73f41be78d18',
    name: '360° Product Viewer',
    description: 'Let customers view products from every angle.',
    category: 'commerce',
  },
  {
    id: '17d75b11-b574-4b49-9708-4ffa8be777a6',
    name: 'Frequently Bought Together',
    description: 'Boost sales with smart product recommendations.',
    category: 'commerce',
  },
  {
    id: '33e73890-99b7-47fa-a53b-67052234c392',
    name: 'Shipping Address Verifier',
    description: 'Validate addresses before shipping to reduce errors.',
    category: 'commerce',
  },
  {
    id: 'ed658741-1feb-4e39-9e66-cc069712a403',
    name: 'Sticky Add to Cart',
    description: 'Keep the buy button visible as shoppers scroll.',
    category: 'commerce',
  },
  {
    id: 'c28c8198-b8c5-4926-b7ec-a751af5c1b87',
    name: 'Variant Price Range',
    description: 'Show price ranges across product variants.',
    category: 'commerce',
  },
  {
    id: '667c362f-3cfb-48a4-8378-aa1c0faedca0',
    name: 'Advanced Product File Uploader',
    description: 'Collect customer files with every order.',
    category: 'commerce',
  },
  {
    id: '90064897-d063-459c-afdb-69856d3e9b08',
    name: 'Additional Fees',
    description: 'Apply custom fees at checkout.',
    category: 'commerce',
  },
  {
    id: 'purple-post-purchase-offers',
    name: 'Thank You Page Offers',
    description: 'Increase sales with post-purchase upsell offers.',
    category: 'commerce',
  },
  {
    id: '4b8f638d-89a0-4fd4-a108-f1bae85f62a4',
    name: 'Square Pay Button',
    description: 'Accept Square payments anywhere on your site.',
    category: 'payments',
  },
  {
    id: '74f0940a-92e3-4914-af11-3666af4aee14',
    name: 'Stripe Payment Button',
    description: 'Accept Stripe payments directly on your site.',
    category: 'payments',
  },
  {
    id: 'ec074ae4-7154-48a4-8603-150030686b7d',
    name: 'PayPal Pay Button',
    description: 'Let visitors check out with PayPal on your site.',
    category: 'payments',
  },
  {
    id: 'aa75945b-211e-4fed-bd31-59417b05fa2e',
    name: 'Apple Payment Button',
    description: 'Accept Apple Pay directly on your site.',
    category: 'payments',
  },
  {
    id: '2e537b7e-7ef4-4304-8004-f59abb0fed76',
    name: 'CashApp Payment Button',
    description: 'Accept Cash App payments directly on your site.',
    category: 'payments',
  },
  {
    id: 'd86d7eda-45d3-42a5-ab6b-31f68d7c320a',
    name: 'Venmo Pay Button',
    description: 'Let US visitors pay with Venmo on your site.',
    category: 'payments',
  },
  {
    id: '9ba846f0-3cbd-4dde-9b62-ccd114294ef3',
    name: 'Donation Payment Button',
    description: 'Accept donations via PayPal, Stripe and Square.',
    category: 'payments',
  },
];

export const AFFINITY_CATEGORIES: AppCategory[] = ['utility', 'social'];
export const CROSS_SELL_SLOTS = 4;

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickCrossSellApps(
  slots: number = CROSS_SELL_SLOTS,
): CrossSellApp[] {
  const isAffinity = (app: CrossSellApp) =>
    AFFINITY_CATEGORIES.includes(app.category);
  const preferred = shuffle(CROSS_SELL_APPS.filter(isAffinity));
  const remainder = shuffle(CROSS_SELL_APPS.filter((app) => !isAffinity(app)));
  return [...preferred, ...remainder].slice(0, slots);
}

export function appTileGradient(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 360;
  }
  return `linear-gradient(135deg, hsl(${hash} 62% 52%), hsl(${(hash + 38) % 360} 66% 42%))`;
}

export function appMonogram(name: string): string {
  const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/);
  const letters = words
    .filter((w) => /[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase());
  return letters.join('') || '?';
}
