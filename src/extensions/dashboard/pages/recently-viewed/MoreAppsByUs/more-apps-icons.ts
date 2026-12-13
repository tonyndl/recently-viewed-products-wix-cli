/**
 * Local App Market icons for every entry in `more-apps-catalog.ts`.
 */

import instagramFeed from './assets/more-apps/instagram-feed.png';
import facebookFeed from './assets/more-apps/facebook-feed.png';
import linkedinFeed from './assets/more-apps/linkedin-feed.png';
import whatsappButton from './assets/more-apps/whatsapp-button.png';
import aiChatAgent from './assets/more-apps/ai-chat-agent.png';
import tiktokFeed from './assets/more-apps/tiktok-feed.png';
import pinterestBoardFeed from './assets/more-apps/pinterest-board-feed.png';
import gallerySlider from './assets/more-apps/gallery-slider.png';
import canvaDesignImporter from './assets/more-apps/canva-design-importer.png';
import dropboxViewer from './assets/more-apps/dropbox-viewer.png';
import shareOnedriveContent from './assets/more-apps/share-onedrive-content.png';
import shareGoogleDriveContent from './assets/more-apps/share-google-drive-content.png';
import googleSheetsTableViewer from './assets/more-apps/google-sheets-table-viewer.png';
import backToTopButton from './assets/more-apps/back-to-top-button.png';
import passwordProtectSitePage from './assets/more-apps/password-protect-site-page.png';
import googleEventCalendar from './assets/more-apps/google-event-calendar.png';
import ageVerification from './assets/more-apps/age-verification.png';
import googleRecaptcha from './assets/more-apps/google-recaptcha.png';
import megaMenusBuilder from './assets/more-apps/mega-menus-builder.png';
import productViewer360 from './assets/more-apps/360-product-viewer.png';
import frequentlyBoughtTogether from './assets/more-apps/frequently-bought-together.png';
import shippingAddressVerifier from './assets/more-apps/shipping-address-verifier.png';
import stickyAddToCart from './assets/more-apps/sticky-add-to-cart.png';
import variantPriceRange from './assets/more-apps/variant-price-range.png';
import advancedProductFileUploader from './assets/more-apps/advanced-product-file-uploader.png';
import additionalFees from './assets/more-apps/additional-fees.png';
import thankYouPageOffers from './assets/more-apps/thank-you-page-offers.png';
import squarePayButton from './assets/more-apps/square-pay-button.png';
import stripePayButton from './assets/more-apps/stripe-pay-button.png';
import paypalPayButton from './assets/more-apps/paypal-pay-button.png';
import applePayButton from './assets/more-apps/apple-pay-button.png';
import cashappPayButton from './assets/more-apps/cashapp-pay-button.png';
import venmoPayButton from './assets/more-apps/venmo-pay-button.png';
import donationPayButton from './assets/more-apps/donation-pay-button.png';

const toUrl = (asset: string | { src?: string }): string =>
  typeof asset === 'string' ? asset : asset?.src ?? '';

export const MORE_APPS_ICONS: Record<string, string> = {
  'a5dd7ce8-07c2-4251-8d58-9657c1a43163': toUrl(instagramFeed),
  '24a93a9f-f0b2-49a4-848c-0aa722d975c6': toUrl(facebookFeed),
  '5aeab350-93ac-47b6-a875-c9cbdbde2353': toUrl(linkedinFeed),
  'd90b499e-144b-4c69-bbbb-ee405703dd3c': toUrl(whatsappButton),
  '3f131caa-4be2-41c4-a70f-9c4dbff99e47': toUrl(aiChatAgent),
  'd56b3e1d-2137-413a-8bf7-18358d3b4a4e': toUrl(tiktokFeed),
  'pinterest-board-feed': toUrl(pinterestBoardFeed),
  '6ec128cd-8605-4359-99b9-a6e31765226e': toUrl(gallerySlider),
  '8460c1ee-af25-4935-b5f0-26fc376157da': toUrl(canvaDesignImporter),
  '88b3ec5f-bb30-4227-8d7b-fb4fe690683d': toUrl(dropboxViewer),
  'c70c15be-7a96-4c76-984e-74e20271f510': toUrl(shareOnedriveContent),
  '6d396a1f-1145-4feb-9531-3b520ab4389e': toUrl(shareGoogleDriveContent),
  '300fe3c1-da96-4566-8f2a-064fbf26786f': toUrl(googleSheetsTableViewer),
  '69ffc48f-59e5-4301-a4dd-f7f67410a1b9': toUrl(backToTopButton),
  'ce829d74-d8e7-4ea8-a42e-6d6dee21758d': toUrl(passwordProtectSitePage),
  '8ebd4dcf-d233-4607-ae22-a521e4408607': toUrl(googleEventCalendar),
  'e951a04f-2257-41a4-9d1a-1414c3bac3cd': toUrl(ageVerification),
  'a3206be4-3bf6-43e1-b4cf-3b5e6bf9e42a': toUrl(googleRecaptcha),
  'e81fbb6c-7cd3-4666-9e33-de9c1fe5b22e': toUrl(megaMenusBuilder),
  'dd2b43ee-f3e5-4ca2-bb87-73f41be78d18': toUrl(productViewer360),
  '17d75b11-b574-4b49-9708-4ffa8be777a6': toUrl(frequentlyBoughtTogether),
  '33e73890-99b7-47fa-a53b-67052234c392': toUrl(shippingAddressVerifier),
  'ed658741-1feb-4e39-9e66-cc069712a403': toUrl(stickyAddToCart),
  'c28c8198-b8c5-4926-b7ec-a751af5c1b87': toUrl(variantPriceRange),
  '667c362f-3cfb-48a4-8378-aa1c0faedca0': toUrl(advancedProductFileUploader),
  '90064897-d063-459c-afdb-69856d3e9b08': toUrl(additionalFees),
  'purple-post-purchase-offers': toUrl(thankYouPageOffers),
  '4b8f638d-89a0-4fd4-a108-f1bae85f62a4': toUrl(squarePayButton),
  '74f0940a-92e3-4914-af11-3666af4aee14': toUrl(stripePayButton),
  'ec074ae4-7154-48a4-8603-150030686b7d': toUrl(paypalPayButton),
  'aa75945b-211e-4fed-bd31-59417b05fa2e': toUrl(applePayButton),
  '2e537b7e-7ef4-4304-8004-f59abb0fed76': toUrl(cashappPayButton),
  'd86d7eda-45d3-42a5-ab6b-31f68d7c320a': toUrl(venmoPayButton),
  '9ba846f0-3cbd-4dde-9b62-ccd114294ef3': toUrl(donationPayButton),
};
