# InfuseKit submission readiness

Updated October 27, 2026. This records verified work and remaining release gates. It does not certify App Review approval or device behavior.

## App Store listing

- Name saved in App Store Connect: InfuseKit Edibles Made Easy.
- Subtitle: Cannabis & THC CBD Calculator.
- Bundle identifier remains com.agcomsolutions.infusekit; Apple app ID 6826289362.
- Description, promotional text, reviewer notes and automatic release are saved. The final 100-character keyword field includes recipes. Description includes explicit US weekly/yearly prices, annual trial eligibility, support email, Privacy, service terms and Apple's standard EULA.
- Reviewer notes explain server-side OpenRouter recognition/generation, permission before sharing, editable recognition and deterministic input-based cannabinoid calculations. Reporting instructions point to My Kitchen → Account & support → Report a recipe or issue. Local exploration does not require a login; optional cloud features use the reviewer's own Apple sign-in rather than developer-issued credentials.
- Copy source: scripts/store-copy.json. Generate copy-ready text with scripts/create-store-documents.py.
- Published privacy disclosures cover eight account-linked data types without advertising tracking.
- Updated header uploaded; iPhone, iPad landscape and iPad portrait previews verified readable. Six marketing screenshots are present for each device family.
- Optional App Accessibility labels remain unpublished because device-level support has not been verified. They are not a required missing submission field.
- App download price set to free. Mac and Vision availability disabled pending platform testing.

## Subscriptions

- Existing annual and weekly products retained, same service level and RevenueCat pro entitlement.
- US prices: annual $49.99; weekly $5.99. Weekly has no trial.
- Annual three-day trial confirmed across all ten enabled markets after adding six missing markets.
- Enabled app and product markets: Argentina, Australia, Canada, Israel, Mexico, South Africa, Switzerland, United Kingdom, United States and Uruguay. All EU countries excluded. Availability does not mean recreational cannabis is universally lawful in a market.
- Annual, weekly and the subscription group were verified together in the coordinated draft. Adding the tested app version remains the final submission dependency.
- Refreshed review screenshots are output/app-store/infusekit-pro-annual-review.png and infusekit-pro-weekly-review.png, both 1206 by 2622 pixels, captured from the shared localhost paywall. Apple processing completed; live store checksums match the final files (annual 6e414e07704cfd1c31eeca32236452f8; weekly 825deff9de57203de4f3d546d4eadcf1).
- RevenueCat live store reads confirm US prices, all ten enabled markets, annual trial coverage in every enabled market, and no weekly trial. Both Apple credentials show valid; default packages and pro entitlement include both live iOS products. Apple server notifications were applied only to InfuseKit and RevenueCat reports them configured correctly.
- Removed the standalone paid-session allowance sentence as requested. Limits remain enforced and disclosed in the listing and Terms. No unlimited AI claim.
- Savings and lower-sugar benefits added without numeric savings, weight-loss, or medical promises.

## Implementation and verification

- Shared native paywall and development-only capture presentation; fixtures excluded from release builds.
- Apple account deletion exchanges fresh authorization server-side, revokes access, retries temporary failures and then erases records.
- InfuseKit-only Apple key stored in development and production Convex secrets; other apps' keys untouched.
- Backend deployed to development and production. Production URL: https://wonderful-cassowary-1.convex.cloud.
- Existing localhost environment uses development; Codemagic must use production configuration.
- Automated tests: 44 passing. Production TypeScript/Vite build, iOS synchronization and whitespace checks passed. Paywall legal links now share consistent color, sizing and accessible tap height.
- Playwright verified recipe browsing, butter cooking steps, ingredient autocomplete, multiple preferences, starter persistence, prepared-ingredient calculations and all three paywall states.
- New onboarding test verifies optional example selection, example calculator, saving, Vegan plus Organic plus Milk exclusion, paywall dismissal and return to the saved recipe without sign-in or camera.
- Live development AI smoke tests verified photo recognition and recipe generation for peanuts and brownie mix with missing ingredients. Browser tests do not establish native purchase or camera behavior.
- Live website pages returned HTTPS 200 with HSTS and nosniff; referenced images and stylesheet were verified available. Support, privacy, terms and deletion contact is infusekitapp@gmail.com.
- Website cannabis-focused copy, deletion disclosures and detailed allowance section in Terms are deployed to the existing Cloudflare project.
- Production AI smoke check succeeded October 27 using synthetic pantry input, returned a useful recipe and missing ingredient, took 1,479ms and cost $0.0006098. Production Convex insights found no issues in the preceding 72 hours. This does not establish end-to-end native behavior.

## Remaining release gates

1. User runs Codemagic ios-testflight on main using infusekit_ios production settings; wait for upload and Apple processing.
2. On iPhone test camera and photo picker, returning from Apple sign-in, annual eligible/ineligible offers, weekly purchase, cancellation, restore, entitlement synchronization, background cooking and account deletion with Apple revocation. Use a disposable test account for deletion.
3. Cook-test recipe drafts before describing them as tested. Keep honest draft labels until verified.
4. Attach the tested build and verify its icon, SDK/privacy declarations and reviewer access. Never supply the owner's credentials or a hidden bypass.
5. Add the app version to the existing draft with both subscriptions and group, resolve build-dependent validation, then Submit for Review. Add for Review alone does not submit. Automatic release is selected after approval.

The Word copy document has been generated but cannot pass visual verification until the packaged document renderer is available. The matching plain-text document is ready to copy from.

## Native build action

Codemagic application: 6adb9eb6b8e564c15b0e01c2. Workflow ios-testflight. Branch main. App Store Connect app 6826289362. Do not submit the previous build as evidence of the new deletion and paywall behavior.

## Policy references

- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/support/offering-account-deletion-in-your-app/
- https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/

The input-based THC/CBD calculator remains subject to Apple's review classification. Describe it truthfully; do not hide functionality or promise approval.
