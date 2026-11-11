# InfuseKit iOS 1.0 resubmission — handoff to Codex

Written November 11, 2026. Workspace `C:/Users/elidu/Desktop/CannaChef AI App`, branch `fable/account-free-ios` (cut from `origin/main` at `b92bc6b`). The code changes are committed as `4076e8f` and pushed to `origin/fable/account-free-ios`. Nothing has been deployed to production and nothing has been changed in App Store Connect or RevenueCat.

---

## 1. Prompt to paste into Codex

> You are continuing the InfuseKit iOS 1.0 resubmission. Read `docs/CODEX_HANDOFF_ACCOUNT_FREE_RESUBMISSION.md` in the workspace `C:/Users/elidu/Desktop/CannaChef AI App` on branch `fable/account-free-ios` and carry out section 4 in order. The code that removes the sign-in requirement is already written and passes tests, type checks and a web build; do not redesign it. Your job is the parts that need the browser, a Mac build and a physical device: deploy the backward-compatible backend to production Convex, run the Codemagic `ios-testflight` workflow, test on a real iPhone and iPad with sandbox Apple Accounts, then update App Store Connect (Age Rating, metadata, privacy answers, subscription review screenshots, header/product-page artwork, build selection) and prepare the reply to App Review.
>
> Rules: (1) Stop and ask the owner before the three irreversible steps — `npx convex deploy` to production, changing any RevenueCat project setting, and pressing Submit/Resubmit for Review. (2) Never state a number of recipes or AI requests anywhere user-facing (app, store listing, website, review notes); the owner will raise the allowance after approval. Never say "unlimited AI" either. (3) Do not reintroduce any sign-in, account or registration screen on iOS. (4) If a device test in section 5 fails, fix it on this branch, re-run section 3's checks and rebuild before touching App Store Connect. (5) Record the commit SHA, Codemagic build number and device/OS for every test you report. Report anything you could not verify as not verified.

---

## 2. Why Apple rejected build 1.0 (9), and what fixes each item

| Guideline | Cause found | Fix | Status |
|---|---|---|---|
| 5.1.1(v) registration before purchase | `NativePaywall.transact` called `onAuthenticate` (Sign in with Apple) before both `purchasePackage` and `restorePurchases`; scan and AI recipe also forced sign-in; My Kitchen had Sign in / Sign out / Delete account | All sign-in removed from the iOS app. Purchase and restore go straight to Apple's sheet. A silent, anonymous server session replaces the account | Code done; needs device proof |
| 2.3.6 Age Rating says In-App Controls exist | Age Rating questionnaire claims Age Assurance; the app only has a self-declared adult checkbox | Set Age Assurance to **None** (and Parental Controls to None) in App Store Connect | **Codex, browser** |

Apple's message asked for exactly these two things. No other guideline was cited.

---

## 3. What is already done (verified on this machine)

### Design decisions
- **No account, ever.** After the adult acknowledgment the app silently calls `signIn('install')`, a new Convex Auth provider that creates a random anonymous user (no name, email or Apple ID). It only gives server requests, limits and reports an owner.
- **RevenueCat identity = that session id**, set with `Purchases.configure`/`logIn`. The server still verifies subscriptions through RevenueCat REST v2 using the *authenticated session's own id*; the app never submits a customer id, plan or expiry. If the session is not ready (offline, backend down), RevenueCat runs anonymously and purchase/restore still work.
- **Restore on a second device** relies on the RevenueCat project setting "Transfer to new App User ID" — confirmed live on November 11. Do not change it (it is project-wide and also affects Android).
- **Pro unlocks locally the moment Apple confirms it**; AI allowance unlocks when the server verifies. If verification lags, My Kitchen shows "Active on this device…" with automatic retries and a Retry button, and never asks the person to buy again.
- **Paid/trial AI usage is counted per store subscription**, not per installation, so reinstalling or restoring on another device cannot multiply it. Free usage is per installation, bounded by an hourly cap on new sessions and by a share of the monthly AI budget.
- **Saved recipes are device-only.** The iOS app no longer writes recipes to the cloud, so a restore can never touch or merge recipe data. Recipes from earlier builds are migrated into one local list.
- **Zero native changes.** Only web assets and Convex functions changed; `ios/` is untouched, so the native layer matches build 9.

### Files changed
- Client: `src/main.tsx`, `src/NativePaywall.tsx`, `src/PaywallView.tsx`, `src/PaywallBenefits.tsx`, `src/paywallCopy.ts`, `src/AccountControls.tsx`, `src/services/purchases.ts`, `src/deviceStore.ts` (new), `src/prototype.css`.
- Backend: `convex/` now starts from the shared backend on `codex/website-recovery-20261030` (identical to `codex/android`, and matching what production runs — production has `googleNative`, `demoAccess` and `funnel`, which `main` lacked). On top of that: `auth.ts` (`install` provider, long-lived sessions), `sessions.ts` (new, hourly admission cap), `schema.ts` (optional fields + one index + one table, all additive), `billing.ts`, `revenuecatState.ts` (subscription chain + environment), `budget.ts` (chain-scoped allowance, free-tier budget share), `account.ts` (erase keeps anonymised subscription usage), `ai.ts`/`vision.ts` (a RevenueCat outage no longer fails an AI request).
- Other: `tests/accountFree.test.mjs` (new, 13 tests), `scripts/store-copy.json` (new listing copy and review notes), `scripts/capture-paywall-review.cjs` (new button names), `.gitignore`.

### Checks run
- `node --test tests/*.test.mjs` → 57 pass, 0 fail.
- `npx tsc --noEmit` and `npx tsc --noEmit -p convex/tsconfig.json` → clean.
- `npm run build` → succeeds.
- Backend pushed to the **development** deployment `opulent-barracuda-114` only (`npx convex dev --once`).
- In a browser against development: fresh start → adult acknowledgment → session created silently → example → paywall → dismiss → My Kitchen, with no sign-in text anywhere; first AI recipe generated; second attempt routed to the paywall and closing it returned to the same screen; report sent; "Erase my InfuseKit data" cleared the device and the session and returned to Welcome.

### Live facts confirmed November 11
- App Store Connect: version 1.0 Rejected; subscription group `InfuseKit Pro` (ID 22508043) with `com.agcomsolutions.infusekit.pro.annual` (1 year) and `com.agcomsolutions.infusekit.pro.weekly` (1 week), all Ready for Review. Age rating currently shows 18+ in 173 regions, 16+ Brazil, 19+ Korea.
- RevenueCat project `0b7d159b`: both iOS products exist with one entitlement each; restore behavior "Transfer to new App User ID"; sandbox testing access "Anybody".
- Production Convex `wonderful-cassowary-1` function list read with `npx convex function-spec --prod` (read-only).

### Not verified — do not report these as passing
- Anything on a real device: StoreKit purchase, trial, restore, second-device restore, camera, iPad layout.
- RevenueCat **offering** contents (the page did not load): that the current offering has an annual and a weekly package pointing at the two iOS products above.
- That RevenueCat's v2 `subscriptions` objects carry `store_subscription_identifier`, `store` and `environment`. The code falls back to the RevenueCat subscription `id` if not; check one real sandbox customer and tell the owner which key was used.
- Production Convex environment variables (not read, to avoid exposing secrets).

---

## 4. Tasks for Codex, in order

### 4.1 Confirm the branch
The work is already committed and pushed (code at `4076e8f`). Run `git fetch` and `git status` to confirm the checkout matches `origin/fable/account-free-ios`, and record the SHA you build from. The untracked `public/images/infusekit-icon-v2.png` is the owner's file and must stay untracked.

### 4.2 Production backend (ask the owner before deploying)
1. In the Convex production dashboard confirm these exist without printing their values: `REVENUECAT_SECRET_KEY`, `OPENROUTER_API_KEY`, `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, `GOOGLE_WEB_CLIENT_ID`, `REVIEW_DEMO_CREDENTIALS`, the three `APPLE_SIGNIN_*`. Confirm `AI_MONTHLY_BUDGET_USD` is unset or ≤ 25 and `INSTALL_SESSIONS` is not `off`.
2. Optional new variables (defaults apply if unset): `INSTALL_SESSIONS_PER_HOUR` (default 300), `AI_FREE_SHARE` (default 0.4 of the monthly AI budget for non-subscribers).
3. Deploy from the committed SHA: `npx convex deploy`. The change is additive: no function, argument or table used by Android or older iOS builds was removed or narrowed.
4. Verify with `npx convex function-spec --prod` that `sessions.js:admit` is present and every function listed before is still there. Run the Android app's sign-in and one AI request against production as a smoke test.
5. Rollback: set `INSTALL_SESSIONS=off` (stops new anonymous sessions immediately) and/or redeploy the previous commit. The schema additions are optional fields and can stay.

### 4.3 RevenueCat (read-only unless something is wrong)
Confirm the current offering exposes an annual package → `com.agcomsolutions.infusekit.pro.annual` and a weekly package → `com.agcomsolutions.infusekit.pro.weekly`, both attached to entitlement `pro`. The app refuses to sell any other product identifier, so a mismatch shows "Plans could not be loaded". Confirm the iOS app's public SDK key equals the `appl_…` fallback in `src/services/purchases.ts` or set `VITE_REVENUECAT_IOS_KEY` in the Codemagic `infusekit_ios` group.

### 4.4 Build
Run Codemagic workflow `ios-testflight` on the pushed SHA with `VITE_CONVEX_URL` = production. Confirm the build number is above 9. Record run, SHA, build number, TestFlight processing.

### 4.5 Device tests (section 5) on a physical iPhone and iPad

### 4.6 App Store Connect
1. **Age Rating** (App Information → Age Ratings → Edit): set **Age Assurance = None** and **Parental Controls = None**. Leave the cannabis/drug-reference descriptors truthful. Save, reopen, confirm it persisted, screenshot it.
2. **Metadata**: paste Promotional Text, Description, Keywords and App Review Notes from `scripts/store-copy.json`. The old notes told reviewers to sign in with Apple and promised cloud synchronization and specific AI counts; all of that is removed. Do not add any counts.
3. **App Privacy**: re-answer for this build. No name or email is collected any more. Still collected: purchase history (RevenueCat), a random user/session identifier, photos and ingredient text the user chooses to send for AI processing (OpenRouter), reports the user writes. Keep "not used for tracking". Answer conservatively where unsure and tell the owner what you selected.
4. **Subscription review screenshots**: the paywall changed. Recapture annual and weekly with `scripts/capture-paywall-review.cjs` (or from the device) and replace the review screenshot on both subscriptions. Check that no listing screenshot shows a sign-in screen, "cloud sync" or the old paywall; replace any that do with captures from the new build.
5. **Header / product page image**: the owner uploaded a new image. Ask the owner which file it is, match it to the asset in App Store Connect, set it as the header/product-page image and check the iPhone and iPad previews for cropping and clipped text. Do not delete the existing assets.
6. Open the rejected 1.0 version → select the new build → confirm both subscriptions and the group are still attached to the submission.
7. Fill the bracketed fields in the reply in section 6, show the owner, and only then reply and resubmit.

### 4.7 Website (`website/`, deployed from the website-recovery branch)
Privacy, Terms and the delete-account page still describe Apple/Google accounts on iOS, cloud synchronization and specific allowances. Update them: iOS needs no account; recipes are stored on the device; data can be erased in My Kitchen → "Support, purchases & data"; remove numeric allowances. Keep the Android account wording that still applies. Deploy before resubmitting, because the listing links to these pages.

---

## 5. Device acceptance tests

Use separate sandbox Apple Accounts for trial-eligible and ineligible cases. For each: build, SHA, device, OS, result.

1. Fresh install, iPhone and iPad: Welcome → adult acknowledgment → example → Skip → InfuseKit Pro screen → ×. **No sign-in sheet or sign-in text appears at any point.**
2. Yearly, eligible account: screen shows the trial length and yearly price; Apple's sheet matches; after confirming, the app returns to My Kitchen with the Pro card "Active…"; an AI recipe works.
3. Yearly, ineligible account: no trial wording; button reads "Continue".
4. Weekly: weekly price, no trial, unlocks.
5. Cancel Apple's sheet: returns to the paywall with no error. Double-tap the button: one sheet only.
6. Delete and reinstall, tap Restore purchases (paywall and My Kitchen → Support, purchases & data): Pro returns without sign-in.
7. Second device, same Apple Account: Restore unlocks Pro. Then reopen the first device: Pro should return on its own within a relaunch; if it needs a manual Restore, report that.
8. An Apple Account with no purchase: Restore reports that no subscription was found.
9. Airplane mode at launch: recipes, calculator and saved recipes work; the paywall shows Retry and Restore and can be closed.
10. Decline AI sharing and deny camera: manual ingredient entry and suggested recipes still work; purchase still possible.
11. Erase my InfuseKit data: returns to Welcome; afterwards Restore brings Pro back.
12. iPad Pro 11-inch if available (the review device): portrait and landscape, larger text size.

---

## 6. Draft reply to App Review (fill brackets after verifying)

> Hello App Review,
>
> Thank you for reviewing InfuseKit. Both items are addressed in build 1.0 ([build number]).
>
> 5.1.1(v) — InfuseKit no longer has any account, registration or sign-in. Browsing, purchasing InfuseKit Pro, starting an eligible free trial and restoring purchases need only the Apple Account used by the App Store purchase sheet. To reach it: launch the app, tap "Start my first batch", check the adult acknowledgment, tap "View recipe preview", "See the recipe", "Save for my first batch", then "Skip". You can also open it any time from the My Kitchen tab by tapping the InfuseKit Pro card. "Restore purchases" is at the bottom of that screen and under My Kitchen → "Support, purchases & data". No credentials are required.
>
> 2.3.6 — The app has no Parental Controls or Age Assurance mechanism; it shows a self-declared adult acknowledgment. We updated the Age Rating selections to "None" for Age Assurance.
>
> Thank you,
> InfuseKit

---

## 7. Known limits and risks to tell the owner about

- **Session token storage**: the anonymous session token is kept in the app's web storage, not the Keychain. It holds no personal data; if iOS clears it, the app silently starts a new session, local recipes are unaffected, and Restore re-links the subscription. Moving it to the Keychain needs a native plugin and was left out to keep this build's native layer unchanged.
- **Two devices, one subscription**: RevenueCat moves the subscription to whichever installation restored last. The app quietly re-claims it on launch (at most once every six hours); test 7 measures how this feels.
- **Sandbox purchases grant Pro on the production backend.** This is required for App Review and TestFlight. Usage is still capped by the allowance and the monthly AI budget.
- **AI allowance is still enforced** (`convex/allowance.ts`). The app no longer quotes any number, so raising it later is a one-line backend change with no app update. Until it is raised, a subscriber who reaches it sees "You've reached your AI recipe allowance for now."
- **Sign in with Apple plugin remains in the binary** solely so an installation that signed in under build 9 can still delete that legacy account. New installations never reach it.
- **Calculator classification (1.4.2)** was not raised by Apple this time; the review notes describe it as input-based estimates with no personal dosing advice. Do not add "dosage" wording to keywords or copy.
- **iPad layout** is the same two-column layout build 9 was reviewed on; it was not redesigned.

## 8. Recommended for 1.0.1 (after approval, not in this submission)

1. Raise the AI allowance server-side, then consider wording such as "Generous AI recipes" only if it stays true.
2. Ask for an App Store rating with Apple's native prompt right after a first saved batch or a finished cook (needs a small native plugin).
3. Keychain storage for the session token.
4. Optional recipe backup across devices, offered as a choice and never required.
5. Measure the funnel (paywall views → trial starts) per storefront before changing prices.
