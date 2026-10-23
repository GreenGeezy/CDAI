# Review the local prototype

Open http://127.0.0.1:5173 while the development server is running. Restart it with `npm run dev` from this project if needed.

## What to try
1. Restart onboarding. Confirm adult access and choose a kitchen preference. Each preference selects a relevant sample recipe.
2. Select each of the five scenarios from the review controls. Confirm an ingredient correction, inspect the missing tahini, leave potency unknown, and recover from the blurry photo.
3. Open the full recipe, enter sample label values, and compare whole batch with per-serving estimates. Invalid values produce an error.
4. Start cooking, use the five-minute timer, finish and save. Reload to confirm the favorite remains on this device, then select Make again.
5. Preview the paywall. Compare annual versus weekly, then turn off Trial eligible. Check the charge amount, timing, renewal terms, and return to free without a second offer.

## Current limitations
Image recognition and purchases are simulated. An uploaded photo stays on this device and does not change the fixed recipe. Illustrations are placeholders. These culinary drafts are not kitchen-tested. Local favorites currently preserve recipe names, not full batch records. The timer has no background notification. Release legal documents and regional eligibility checks remain outstanding.

## Verification record
Earlier browser walkthrough verified welcome, adult gate, preferences, capture, ingredient confirmation, full recipe, blurry recovery, correction warning, and annual trial eligibility switching. The latest timer, persistence, focus handling, and timeline changes pass compilation but still need a browser/device review because browser control became unavailable during this pass.

Seven calculation/allowance tests pass. They do not validate visual layout or prove conversion improvements.

## Redesign verification — October 22, 2026
- Production build passes; existing 7 calculation/allowance tests pass.
- Separate Playwright browser used after in-app browser tool returned disabled.
- Inspected welcome, example and annual paywall screenshots at 390×844.
- Walked adult gate, example, vegan/milk choices, weekly plan copy, simulated access, recipe restriction notice, five cooking steps and saved recipe.
- 320px kitchen layout had no horizontal overflow.
- No live purchases, account changes or AI calls were made.
- Four alternate scenarios, trial-ineligible annual pricing and 320px paywall overflow checks also passed.

## Edition 8 — final prototype polish
- Replaced onboarding Explore Pro plans with Continue; actual purchase CTAs retain trial/price specificity.
- Added visible diet-category icon badges on preferences, retained functional preference badges on welcome. No claims that the pictured recipe is healthy or suitable for selected restrictions.
- Converted bundled pantry/brownie assets from ~5.38 MB total PNG to ~0.88 MB total JPEG; originals retained. Added Photo retry fallback and explicit dimensions.
- Restarted stopped localhost server. Edition 8 label distinguishes current content from old screenshots/tabs; URL query strings are labels, not independently versioned builds.
- Build passed. Browser walkthrough verified new Continue CTA, lower-sugar selection, rendered main image, annual paywall, weekly trial exclusion and 320px overflow. Screenshots inspected for paywall/preferences.
- Apple 3.1.2(c) requires clear subscription information, not the phrase Explore Pro plans. This remains a simulated prototype; legal links, live billing, actual AI, account/privacy controls and cannabis feature review remain production gates.
