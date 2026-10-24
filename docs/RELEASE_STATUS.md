# InfuseKit release status — October 24, 2026

## Verified account configuration
- App Store Connect: 6826289362, InfuseKit: Edible Recipes; bundle com.agcomsolutions.infusekit.
- App and weekly/annual subscription availability: United States, Canada, Mexico, Germany, Luxembourg, Uruguay.
- Weekly U.S. price $5.99, no trial. Annual U.S. price $49.99, three-day trial in the six launch countries; Apple calculates local prices.
- RevenueCat live Apple products imported and attached to pro and default weekly/annual packages. Existing Test Store products preserved.
- RevenueCat Apple purchase/API credentials validated. Read-only V2 verification secret is server-only in both Convex environments.
- Website and Apple review contact use infusekitapp@gmail.com.
- Codemagic app 6adb9eb6b8e564c15b0e01c2; signing profile infusekit_app_store uses the existing distribution certificate.
- Build 1.0.0 (1) uploaded and processed. Encryption question completed. InfuseKit Internal shows one build Testing and ejmduff@gmail.com Invited.
- Codemagic's first post-processing failed when assigning an automatic internal group. Configuration now relies on Apple's internal automatic distribution.

## Implemented and checked
- Sixteen calculation, allowance, cost-accounting and RevenueCat state tests pass; app and Convex TypeScript compile.
- Live pantry photo → recognized ingredients → generated culinary recipe passes against development Convex/OpenRouter.
- Native camera/library integration is present; requires iPhone verification.
- Native Apple sign-in plugin, entitlement, single-use nonce and server-side Apple JWT validation implemented. Challenge issuance and forged-token rejection verified; genuine Apple login awaits iPhone.
- Stable Convex user IDs replace session-dependent owner IDs across billing, AI and records.
- V2 RevenueCat access read verified. AI requests reconcile access before reservation; cloud saves require recent verification for paid access.
- Account smoke test verifies ownership isolation, cross-account denial, inactive billing result, immediate deletion access block.
- Account deletion uses bounded asynchronous cleanup of application, authentication/session and verification records.
- Cloud recipe loading and per-account local recipe caches implemented. Reports write to the operator-visible Convex reports table.
- Batch input updates automatically; saved snapshot cannot silently retain previously attached values.
- Production backend deployed with guests disabled. App browser demo remains isolated from native purchases.
- Existing brand mark replaces the Capacitor template icon. Xcode pinned to 26.6 after a successful archive.

## Required before public release
- Install the newest TestFlight candidate and verify genuine Apple login, camera/library, native purchases/cancellation/restore, backgrounding and account switching.
- Apple authorization revocation on deletion and provider-side RevenueCat data deletion still need a verified implementation/process.
- Google sign-in and Android billing/signing/Play setup are not complete. No Android readiness is claimed.
- Recipe infusion substitutions, flower preparation guidance, cook testing, timers and resumable cooking remain incomplete.
- Nine beginner recipe cards still need matching images; existing six dietary photographs are illustrative.
- Public privacy/terms/deletion pages must be updated and deployed to reflect native connected testing before public release.
- Final age rating, privacy disclosures, screenshots, app description, subscription review screenshots and final review submission remain outstanding.
- EU trader/DSA requirements need truthful completion before EU distribution; country selection alone does not resolve them.

Keep copy concise. Add required billing/privacy disclosures and review access instructions, without unnecessary commentary. No real-device success, sandbox purchase success or App Store approval is claimed.
