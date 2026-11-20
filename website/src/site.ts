// Single source of truth for links and facts shown across the website.
// After App Store approval, paste the product page link into APP_STORE_URL
// (for example https://apps.apple.com/us/app/infusekit-edibles-made-easy/id0000000000).
// Every download button switches from "Coming soon" to a live App Store link.
export const APP_STORE_URL = '';

export const APP_NAME = 'InfuseKit';
export const APP_FULL_NAME = 'InfuseKit: Edibles Made Easy';
export const COMPANY = 'Agcom Solutions LLC';
export const SUPPORT_EMAIL = 'infusekitapp@gmail.com';
export const SITE = 'https://infusekit.mastergrowbot.com';

// U.S. App Store prices. Local prices and trial eligibility are shown by Apple before purchase.
export const PRICE_YEARLY = '$49.99';
export const PRICE_WEEKLY = '$5.99';
export const TRIAL_DAYS = 3;

export const LEGAL_UPDATED = 'November 20, 2026';

export const mailto = (subject: string) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
