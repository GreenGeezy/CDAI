# InfuseKit Android release record

Updated 28 October 2026. Implementation checks and release acceptance are different; this submission is not yet ready for production review.

## Configuration

- Repository: GreenGeezy/CDAI, branch codex/android; main baseline b92bc6b.
- Package com.agcomsolutions.infusekit, version 1.0.0, minimum API 24, target API 36.
- Production Convex: https://wonderful-cassowary-1.convex.cloud.
- RevenueCat project proj0b7d159b, Android app app3da76c1b72, entitlement pro, offering default. Apple mappings retained.
- Play app 4972780848171372546 in organisation 7703153003604278588.
- Separate Codemagic app 6ae21ea7cfd33e35d474619f with read-only SSH access to the same repository.

## Build and owner handoff

Workflow android-internal uses Node 22 and Java 21. Protected group infusekit_android contains the production backend URL, public Android RevenueCat key, public Google web client ID, base64 upload key, alias and signing passwords. The workflow rejects missing settings, runs tests, builds the web app, synchronises Capacitor and generates a signed AAB. It stops before Play publishing.

Version codes use UTC Unix minutes. Avoid parallel builds in one minute and never upload a lower code. The owner runs the first Codemagic build and tests the installation. The first AAB upload is manual to internal testing; configure subsequent automated uploads as internal drafts only. The owner submits production.

Back up the upload keystore and password securely outside the checkout. Local material is in ignored .private; never commit it or include it in release notes.

## Verified locally

- 50 automated checks pass, including Google nonce replay/expiry, demo rate limits, Android offer selection and iOS regression coverage.
- TypeScript and production web build pass.
- Google Credential Manager bridge compiles in debug and signed release builds.
- Signed AAB builds and its JAR signature verifies against the upload certificate.
- Resolved Play Billing dependency is 8.3.0.
- All packaged 64-bit native libraries have 16 KB ELF load alignment. APK ZIP alignment and Play checks remain separate.
- Development and production demo authentication and server-verified RevenueCat Pro reconciliation succeeded.
- Updated legal website builds under Node 24. Hosting deployment remains pending.

These checks do not replace emulator, physical-device, Play purchase or pre-launch testing.

## Outstanding release acceptance

1. Finish Google API enablement, RevenueCat credential validation and real-time notifications.
2. Activate Play subscription infusekit_pro: weekly $4.99/week without trial; annual $39.99/year with eligible trial-3-days offer. Review all ten launch-market prices.
3. Upload the first Codemagic AAB, enable Play App Signing and add its signing certificate to Google OAuth. The upload-certificate client exists. Verify production OAuth audience/branding.
4. Test installed Google sign-in, cancellation, account isolation and offline recovery.
5. Test eligible/ineligible annual offers, weekly, pending/cancelled purchases, restoration, renewals, refunds and expiration. Never grant Pro from client-only claims.
6. Complete rating, audience, Data safety, health/financial/government/ads declarations based on actual app/SDK behaviour. Save drafts; do not submit production.
7. Deploy legal website updates and verify deletion/support links.
8. Capture real Android phone/tablet screenshots, compose approved messages and create provenance manifest/contact sheets.
9. Verify camera denial/cancellation/process recreation, Back, keyboard, large text, tablets, timers/progress, deletion and Play pre-launch findings.

## Reviewer access and operations

Reviewer and disposable credentials are held privately and supplied only through Play Console. Both use the real app with isolated demo data and finite RevenueCat Pro grants through 28 October 2030. Renew before expiry and test before each submission. Demo activity is excluded from aggregate funnel counts.

Review new Convex reports with their recipe context, reproduce issues, correct unsafe templates/prompts and record the response in support records. Never treat photos as potency or allergen validation.

Account deletion removes app-owned cloud data and sessions. Verify associated RevenueCat/provider data handling and retained billing records before final Data safety submission. Google and Apple accounts are not automatically merged by email.

Read daily aggregate funnel counts through internal funnel:daily. No photos, pantry text or preferences are included. Check budgetAlerts for 50%, 80% and 100% thresholds without automatically increasing the $25 ceiling. Verify the OpenRouter key's separate provider limit.

## Organic launch programme

Days 1-14: prioritise crashes, login, billing and first-recipe completion. Days 15-30: add the verified Android download link and publish two useful beginner articles weekly. Days 31-60: improve the largest measured funnel drop-off and test one listing change at a time. Days 61-90: focus on repeat cooking, saves, retention and strongest organic entry pages. No paid acquisition or automatic budget increases are authorised.
