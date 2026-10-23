# InfuseKit: the 80/20 design decisions

Research and prototype review: October 22, 2026. Revenue claims below are not audited. No design pattern guarantees $10k MRR.

## Evidence from the user's X history/bookmark search

- [Nine-step onboarding framework](https://x.com/SummitSatoshi/status/2108000920395243627): read the expanded post. Adopt large answer targets, progress, and relevant personalization. Reject fabricated comparative scores, anxiety amplification, premature review prompts, artificial loading, and an immediate second paywall after dismissal. The source is a suggested prompt, not a controlled conversion study.
- [Underlying onboarding claim](https://x.com/ErnestoSOFTWARE/status/2107979185075458475): claims analysis of 21,346 onboardings and a “$1M” structure. No methodology or attributable revenue evidence was visible. Treat as inspiration, not validation.
- [Goal reminder before payment](https://x.com/samuel_yostt/status/2107215356620149030): the actionable hypothesis is to connect the offer to the outcome the user chose. Prototype paywall copy reflects the selected kitchen preference.
- [15.9% conversion claim](https://x.com/samuel_yostt/status/2108654230861148321): visible post reports one week's conversion. Denominator, traffic composition, sample size, retention, and refunds were not provided. Do not use as a forecast.
- [Paywall benchmark teaser](https://x.com/freddyfvng/status/2112232468644311316): read expanded post; cites 78,000 paywalls and 30,000 apps but gates the forthcoming report behind a comment. No comment sent. The denominator/methodology is unavailable; the “100x” headline is marketing, not an expected effect.
- [In-app support](https://x.com/frederickjames/status/2112162857567625568): support can uncover objections and failure points. Start with a simple report/help path; a paid support platform is unnecessary for the prototype.

## Public sources and application

[Cal AI](https://apps.apple.com/us/app/cal-ai-calorie-tracker/id6480417616) has strong visible popularity evidence (372K ratings, 4.8 at inspection), a concise photo-led promise, and reviews valuing editable results. Borrow the clear action and correction path; do not assume its full onboarding or paywall was inspected inside the native app.

[Canabee](https://apps.apple.com/us/app/canabee/id1542549490) advertises a broad recipe/cooking toolkit. Its listing is evidence of features, not independently verified revenue or dominance. Compete on speed, comprehensibility, and repeat cooking rather than feature count.

[Apple purchase design guidance](https://developer.apple.com/design/human-interface-guidelines/apple-in-app-purchase) supports clearly presented choices and subscription terms. [RevenueCat's 2026 report](https://www.revenuecat.com/state-of-subscription-apps) supplies aggregate subscription context; correlations between paywall models and revenue do not prove causality for this niche.

## Highest-impact priorities

1. One understandable promise: turn ingredients into a usable cooking idea. Show a real complete result before asking for money.
2. Ask only what changes the experience. One optional kitchen preference currently selects the sample recipe. Defer account creation and permissions.
3. Make correction and recovery easy. Editable ingredient list, visible missing ingredients, unknown potency, and blurry-image recovery are first-class scenarios.
4. Make paid value concrete. Offer after a saved recipe; tie copy to the chosen preference. Annual default, $49.99/year, three-day trial only when eligible; weekly $5.99, no trial. Close always works, no follow-up discount ambush.
5. Build repeat value. Saved recipes and Make again are more relevant than cannabis-consumption streaks.
6. Measure the whole path. Recipe completion and repeat cooking come before paid optimization; then measure mature paid outcomes, refunds, and contribution margin rather than trial starts alone.

## Local prototype scope

Five scenario controls: clear pantry, correction, missing ingredient, unknown potency, blurry recovery. Walkthrough: welcome → adult access → preference → sample/photo → confirmation → complete recipe → guided steps → saved → optional paywall. Trial eligibility toggle exercises annual copy without a trial. No services called or purchases made. User photos are local object URLs; analysis uses fixed fixtures. Saves last for the session. Illustrations are design placeholders, not tested food photographs.

## Test before more integration

Use five target adults for qualitative sessions. Ask each to find a recipe, correct an ingredient, explain whole-batch versus per-serving estimates, save and reopen it, and explain exactly when/how much the annual trial charges. Record where they hesitate without coaching. Test all five recovery paths. Do not claim improved conversion until observed with real acquisition cohorts.

For $10k MRR context: $49.99/year is about $4.17 in normalized monthly gross subscription revenue per active annual subscriber. Roughly 2,401 annual subscribers imply $10k gross MRR before store fees, refunds, taxes and AI costs. Annual cash collected is not monthly recurring revenue. Acquisition and retention must support that base; screen polish alone cannot.

## Brownie-first redesign — October 22, 2026

Replaced the main prototype rather than incrementally restyling its old dashboard. Audience hypothesis: adult home cooks in the US/Canada seeking a familiar first edible project, simple steps, and understandable estimates. This is a hypothesis to test, not validated market research.

Sources revisited:
- https://canabee.ca/recipes — broad recipe library and Cook Mode; classic brownies are prominently represented. We narrow the initial experience to one familiar result instead of competing on catalog size.
- https://apps.apple.com/us/app/dosed-cannabis-cooking-calc/id1497228760 — calculation-led positioning; public review confusion supports visually separating batch and serving quantities.
No verified competitor revenue or ranking evidence establishes either as the most successful app.

Implemented: original generated brownie and pantry imagery; mobile-first cream/forest visual system; image entrance, floating card, scanning line, staggered tags, result reveal and reduced-motion handling; short adult gate; example before personalization/payment; 12 diet choices, nine common allergens and free text; conditional weekly/annual/eligible offers; five brownie scenarios; stepwise cooking and local saved favorite.

Limits: scripted analysis; no live AI, store billing or diet adaptation. Original ordinary-butter recipe draft has not been kitchen tested. Separate potency calculator is not a personal dose recommendation. Images are illustrative. Font loading currently uses Google Fonts, with local sans-serif fallbacks; bundle fonts before native release.

## CTA refinement
Prototype v4 uses explicit actions: See how it works; Show my recipe preview; Make it fit my kitchen; Explore Pro plans; Start 3-day free trial; Start yearly plan — $49.99/year (ineligible); Start weekly plan — $5.99/week; View brownie recipe; Start cooking — step by step; Save to My Kitchen.
The annual trial CTA appears only in the eligible annual state. Immediate prices remain on paid CTAs. Renewal terms, selected price, close and restore remain available. No generic Continue purchase button, fake urgency, earnings promises or claims of proven conversion uplift. Production prices/eligibility still must come from the store. Evaluate paid proceeds per activated user and refunds, not clicks alone.

## Pantry-first v7 — October 23
80/20 priorities implemented:
1. Feature comprehension: pantry camera view, scan animation, ingredient tags and thumbnail recipe match lead the welcome screen. Three compact icons communicate photo, review and saving benefits.
2. Personal relevance: tappable preference badges carry the selection into onboarding. They are preferences, not claims that the illustrated brownie is lower-sugar, vegan, allergen-safe or gluten-free. Existing fixed-recipe mismatch notice remains.
3. Purchase clarity: eligible annual trial timeline ($0 today → $49.99/year after 3 days), accurate plan-specific CTA and renewal/usage terms. No timeline for weekly or ineligible annual.
4. Retention: notes, ingredient check-off, favorites and independent feedback remain. Native review request after meaningful use is a production task; no star-gating, incentives, fabricated social proof or requests for five stars.

New Create UI offers camera capture where the device supports it, file selection and manual entry. Selected photos stay local; no live recognition is claimed. Browser test passed photo selection → manual review → recipe, selected preference carryover, trial path, weekly timeline exclusion and 320px overflow check. Build passed. Native camera behavior and real AI remain untested/unimplemented in the prototype.

No measured revenue or conversion uplift is claimed. Next measure first-recipe completion and 30/60-day net proceeds per activated user, with refunds and support complaints as guardrails.
