# Tomorrow: prototype to store-ready MVP

Prepared October 22, 2026. Working session: Friday, October 23, 2026.

## What is ready
The visual prototype includes onboarding, example analysis, diet/allergy choices, trial presentation, a replayable tutorial, five scenarios, ingredient check-off, cooking steps and local favorites. It is an interaction/design baseline, not the finished native app. Purchases and analysis remain simulated; recipe adaptations are not implemented.

## Decisions to make together (about 20 minutes)
1. Brand: keep InfuseKit provisionally, or choose CannaChef/CannaPantry. Clear the chosen name before buying a domain or finalizing store assets. Suggested listing: InfuseKit: Edible Recipes.
2. First release: approve brownies as the leading example and select a small reviewed recipe set. Keep broad diet preferences, but only claim adaptations we implement and validate. Unsupported preferences must produce an honest alternative/unavailable result.
3. Calculator: decide release scope after reviewing Apple's drug-dosage-calculator rule. Educational batch math is not automatically exempt. If it cannot be supported for review, ship recipe/cooking value first and remove calculator promises consistently from product and paywall.
4. Support: choose a public support email and legal business/contact details for privacy/support pages. Do not publish a personal address without deliberate selection.

No need to reopen the agreed pricing, $5 AI pilot ceiling, website-only marketing, or existing developer membership unless you want to change them.

## Useful manual work
- Walk through the latest prototype on an actual phone. Note the exact screen and anything unclear; ask 2–3 adult target users to find a recipe, check ingredients and save it without help. This is useful feedback, not a prerequisite for beginning integration.
- Make an iPhone and an Android device available for camera, sign-in, purchase and accessibility testing; identify a few adult testers.
- Test the ordinary non-infused brownie base recipe and review recipe rights/quantities before publishing. Do not claim the generated image depicts a kitchen-tested result.
- Be available for account login, two-factor authentication and any signing/OAuth steps that require the account owner. Do not paste secrets into chat.
- If Google Play identifies this developer account as a personal account created after November 13, 2023, its production-access process currently requires at least 12 opted-in closed testers for 14 consecutive days. We should inspect the actual account type before making this a launch dependency.

## Work I can handle with existing authorization
1. Refactor the approved prototype into maintainable screens and components while preserving the design.
2. Connect the existing Convex development project and existing capped OpenRouter key. Benchmark recognition/adaptation against the five scenarios; enforce server allowances, validation and budget limits.
3. Complete Google/Apple auth and Capacitor redirect tests; add photo-sharing consent, deletion and saved-record synchronization.
4. Configure new app-specific Apple/Google records and real products in the existing developer accounts; connect existing isolated RevenueCat project; test eligibility, restore, refunds and expiration.
5. Implement camera/manual entry, reliable ingredient review, supported dietary adaptations, offline records and interrupted cooking recovery.
6. Prepare privacy/terms/support pages, actual store screenshots, age/content questionnaires, data disclosures and reviewer instructions based on shipped behavior.
7. Configure Codemagic signing/builds and distribute TestFlight/Play internal or closed test builds before production submission.

## Already set up — do not repeat
- Apple organization membership already verified; no re-verification request needed.
- Convex account/project exists under agcomsol@gmail.com; auth providers still need configuration.
- OpenRouter capped pilot key exists in Convex server secrets; no new key required.
- RevenueCat project and test products exist; live Apple/Google products remain to be configured.
- Native platform projects exist; signed native builds/device verification remain.

## First deliverable tomorrow
A real device build that completes one end-to-end journey: sign in → consent/photo or manual input → confirm ingredients → validated recipe → save/reopen. Then finish billing and release checks. Do not spend the day repeatedly redesigning the approved screens.

## Submission gates
See APPLE_RELEASE_REVIEW.md. Replace all simulation buttons and placeholder policies; review cannabis feature restrictions on both stores; verify app-specific privacy and billing requirements, device behavior and account deletion. No promise of approval or release date. Do not market unavailable store downloads.

References:
https://developer.apple.com/app-store/review/guidelines/
https://support.google.com/googleplay/android-developer/answer/14151465
