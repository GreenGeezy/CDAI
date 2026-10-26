# InfuseKit submission readiness

Updated October 26, 2026. This records verified work and remaining release gates. It does not certify App Review approval or device behavior.

## App Store listing

- Name saved in App Store Connect: InfuseKit Edibles Made Easy.
- Subtitle: Cannabis & THC CBD Calculator.
- Bundle identifier remains com.agcomsolutions.infusekit; Apple app ID 6826289362.
- Description, promotional text, reviewer notes and automatic release were saved. Final keyword source adds recipes (100 characters total) because Recipes is no longer in the app name; this last keyword change still needs saving in App Store Connect.
- Copy source: scripts/store-copy.json. Generate copy-ready text with scripts/create-store-documents.py.
- Published privacy disclosures cover eight account-linked data types without advertising tracking.
- Updated header uploaded and iPhone crop verified. Final iPad preview still needs inspection.
- App download price set to free. Mac and Vision availability disabled pending platform testing.

## Subscriptions

- Existing annual and weekly products retained, same service level and RevenueCat pro entitlement.
- US prices: annual $49.99; weekly $5.99. Weekly has no trial.
- Annual three-day trial confirmed across all ten enabled markets after adding six missing markets.
- Enabled app and product markets: Argentina, Australia, Canada, Israel, Mexico, South Africa, Switzerland, United Kingdom, United States and Uruguay. All EU countries excluded. Availability does not mean recreational cannabis is universally lawful in a market.
- Both prior review screenshots finished processing. Annual and subscription group are in the coordinated draft; weekly draft inclusion needs confirmation.
- Latest paywall changes require replacement review screenshots: output/app-store/infusekit-pro-annual-review.png and infusekit-pro-weekly-review.png, both 1206 by 2622 pixels, captured from the shared paywall.
- Removed the standalone paid-session allowance sentence as requested. Limits remain enforced and disclosed in the listing and Terms. No unlimited AI claim.
- Savings and lower-sugar benefits added without numeric savings, weight-loss, or medical promises.

## Implementation and verification

- Shared native paywall and development-only capture presentation; fixtures excluded from release builds.
- Apple account deletion exchanges fresh authorization server-side, revokes access, retries temporary failures and then erases records.
- InfuseKit-only Apple key stored in development and production Convex secrets; other apps' keys untouched.
- Backend deployed to development and production. Production URL: https://wonderful-cassowary-1.convex.cloud.
- Existing localhost environment uses development; Codemagic must use production configuration.
- Automated tests: 44 passing after final copy changes. Production TypeScript/Vite build, iOS synchronization and whitespace checks passed.
- Playwright verified recipe browsing, butter cooking steps, ingredient autocomplete, multiple preferences, starter persistence, prepared-ingredient calculations and all three paywall states.
- New onboarding test verifies optional example selection, example calculator, saving, Vegan plus Organic plus Milk exclusion, paywall dismissal and return to the saved recipe without sign-in or camera.
- Live development AI smoke tests verified photo recognition and recipe generation for peanuts and brownie mix with missing ingredients. Browser tests do not establish native purchase or camera behavior.
- Live website pages returned HTTPS 200 with HSTS, CSP and nosniff. Support, privacy, terms and deletion contact is infusekitapp@gmail.com.
- Website cannabis-focused copy and deletion disclosures deployed. Latest detailed allowance section in Terms still needs deployment.

## Remaining release gates

1. Upload the refreshed annual and weekly paywall review screenshots and verify processing.
2. Confirm weekly product is included alongside annual, group and app version in the same draft submission.
3. Confirm final iPad header crop and inspect accessibility questionnaire without claiming untested support.
4. Deploy the latest Terms allowance section.
5. Run Codemagic ios-testflight on main using infusekit_ios production settings; wait for upload and Apple processing.
6. On iPhone test camera and photo picker, returning from Apple sign-in, annual eligible/ineligible offers, weekly purchase, cancellation, restore, entitlement synchronization, background cooking and account deletion with Apple revocation. Use a disposable test account for deletion.
7. Cook-test recipe drafts before describing them as tested. Keep honest draft labels until verified.
8. Attach the tested build, verify icon/screenshots, and resolve reviewer-access validation. Apple sign-in instructions must be tested; never supply the owner's credentials or a hidden bypass.
9. Add the app version to the existing draft, resolve validation, then Submit for Review. Add for Review alone does not submit. Automatic release is selected after approval.

The Word copy document has been generated but cannot pass visual verification until the packaged document renderer is available. The matching plain-text document is ready to copy from.

## Native build action

Codemagic application: 6adb9eb6b8e564c15b0e01c2. Workflow ios-testflight. Branch main. App Store Connect app 6826289362. Do not submit the previous build as evidence of the new deletion and paywall behavior.

## Policy references

- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/support/offering-account-deletion-in-your-app/
- https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/

The input-based THC/CBD calculator remains subject to Apple's review classification. Describe it truthfully; do not hide functionality or promise approval.
