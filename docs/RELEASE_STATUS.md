# InfuseKit release status — October 23, 2026

## Accounts and public identity
- App Store Connect app: 6826289362, InfuseKit: Edible Recipes.
- Bundle identifier: com.agcomsolutions.infusekit, Apple sign-in capability registered.
- Support: infusekitapp@gmail.com. Website support/privacy/terms/deletion pages updated and deployed.
- Codemagic application: 6adb9eb6b8e564c15b0e01c2 (CDAI). Existing integration: Codemagic LLC Final Key.
- RevenueCat project: proj0b7d159b; iOS app: app9c0cd19c46. Existing purchase and App Store API keys selected and validated in dashboard.

## Implemented and verified
- App production build and thirteen unit tests pass.
- Shared recipe catalogue now includes beginner recipes and dietary presets. Drafts still require kitchen testing.
- Deterministic THC/CBD estimates support labeled prepared ingredients and explicitly theoretical flower content.
- Recipe cooking steps, local batch snapshots and reopening are connected. Authenticated saves also write snapshots to Convex development.
- Native purchase/restore UI calls RevenueCat; cloud access reconciliation fetches verified subscriber data server-side.
- Convex plugin installed and MCP connection verified. Development backend deployed.

## Not yet complete; do not describe as release-ready
- Apple/Google OAuth credentials and Capacitor callback flow.
- Production Convex authentication and provider secrets; development currently has guest pilot access.
- Live Apple weekly/annual products, annual trial, RevenueCat offering mappings.
- RevenueCat server API secret, webhooks/renewal/refund synchronization, and sandbox purchase verification.
- Account deletion/revocation and delivery of content reports to an operator.
- Cloud batch loading and account-isolated offline caching.
- Recipe infusion substitutions/preparation guidance, cooking timers and resumable progress.
- New beginner recipe images (existing six illustrative dietary images remain).
- Codemagic environment group, signing/build validation, internal TestFlight group, and installed iPhone test.
- Final store metadata, privacy declarations, age rating, screenshots, and review submission.

No successful TestFlight upload or real-device verification is claimed.
