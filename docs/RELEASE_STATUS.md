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
- Recipe cook testing and a reviewed flower preparation guide remain incomplete; prepared-fat substitution copy, cooking timers and resumable steps are implemented.
- All 15 recipe cards have bundled illustrative photography; confirm rendering on the next iPhone build.
- Public privacy/terms/deletion updates were deployed; confirm final policy behavior against the release candidate.
- Final age rating, privacy disclosures, screenshots, app description, subscription review screenshots and final review submission remain outstanding.
- EU trader/DSA requirements need truthful completion before EU distribution; country selection alone does not resolve them.

Keep copy concise. Add required billing/privacy disclosures and review access instructions, without unnecessary commentary. No real-device success, sandbox purchase success or App Store approval is claimed.
## October 24 continuation
- Tester redeemed the invitation and confirmed InfuseKit now appears in TestFlight. Visibility issue resolved; no other apps changed.
- Build 1.0.0 (2), UUID 5d4bb7b0-4ca1-4c7f-b770-f20321f25ac9, archived/uploaded/processed from commit d7d339f. Codemagic then attempted external beta review because submit_to_testflight means review submission, not binary upload. Current YAML disables beta/public review submission and retains upload + Apple internal automatic distribution. This latest configuration still needs its next CI run.
- Both subscriptions moved to access level 1 in the Apple group; save action initiated, final persisted state needs confirmation.
- Localhost on port 5173 restarted. Nine missing beginner image cells generated and installed; source/prompt documented in GENERATED_ASSETS.md.
- Updated privacy, terms and deletion pages built and deployed successfully through Cloudflare; subsequent public HTTPS page verification pending.
- Added persistent cooking timer and per-account recipe progress; full recipe resume needs iPhone testing.
- Tested in browser: select simple preset, edit THC/CBD/quantity, save to local and cloud, reopen with the edited quantity preserved. Recipe catalogue now has all 15 illustrative images.
- Source font files are now bundled under OFL licenses for offline rendering. Added iPhone safe-area layout handling.
- Fixed sign-in return destination, duplicate save guard, free local save limit, and deletion cleanup of local cooking progress.
- Blocked saved preset selection when its declared allergens conflict with the user's exclusions. This is not an allergen-safety guarantee.
- Backend protects against in-flight writes recreating records after deletion. Sixteen unit tests and account-isolation/deletion/provider checks pass. Latest backend deployed to production.
- Browser controls failed to attach after fresh reconnect attempts during the latest continuation. Do not claim the latest source changes were built/uploaded through Codemagic yet. User does not need to reverify membership; next required input is genuine iPhone behavior.

## iPhone feedback fixes — October 24
- Fixed the camera plugin's required NSPhotoLibraryAddUsageDescription; added an automated check against the installed plugin's required keys. Capture now returns compressed base64 bytes directly instead of fetching a temporary native file URL. Camera denial and cancellation have distinct handling.
- Native paywall fetches Apple prices before account creation, with timeout/retry, selected annual styling, computed annual savings and verified eligible trial copy. No invented prices or simulated native purchase success.
- Calculator uses Ingredient → Label → Servings, explicit units, separate THC/CBD cards, separate whole-batch/per-serving results, and clears values when units change.
- Multiple diet and allergen selections persist; all selected diets are applied to template matching. Known generated ingredient conflicts are rejected. Model-written dietary claims are discarded.
- All 15 preset cards have bundled generated illustrative imagery, including nine beginner dishes. Asset prompt/provenance is in GENERATED_ASSETS.md.
- Pantry AI now selects a compatible template from the catalogue instead of always requesting brownies. Latest functions deployed to development and production. Gemini 2.5 Flash Lite remains the bounded pilot model; this is not a claim that it is universally optimal.
- 26 automated checks pass; production web build and iOS package synchronization pass. Live recognition/generation and account ownership/deletion checks pass. Real iPhone camera and StoreKit purchases must be retested on this candidate.
- Ready for a manual Codemagic internal TestFlight build, not a claim of public submission readiness. Remaining public-release blockers listed above still apply, especially Apple authorization revocation, genuine-device purchase checks, final disclosures/screenshots and cook testing.

Reference review: Canabee's Canadian listing displayed 4.7/5 from 13 ratings; Dosed's US listing displayed 4.1/5 from 11 ratings. These small, different storefront samples do not establish a highest-revenue or market-leading app. Adopted clear inputs, ingredient search and distinct batch/serving results rather than copying unsupported potency claims.
https://apps.apple.com/ca/app/canabee/id1542549490
https://apps.apple.com/us/app/dosed-cannabis-cooking-calc/id1497228760
https://developer.apple.com/design/human-interface-guidelines/apple-in-app-purchase


## Ingredient and conversion flow fixes — October 24
- Add Ingredients is a primary home action with common ingredient chips and autocomplete; suggestions require explicit selection.
- Calculator has its own home shortcut and bottom tab.
- Paywall CTA starts sign-in and continues to the store sheet in one flow; cancellation exits cleanly and duplicate taps are guarded. Trial eligibility is checked again before purchase; changed eligibility requires review of paid terms.
- AI permission is a one-time explicit Allow & analyze action, remembered locally and revocable from My Kitchen. Provider disclosure is preserved under Apple 5.1.2(i).
- Ingredient matching presents three catalogue options with additional ingredients before any cloud request. Failed AI or exhausted allowance does not remove these options.
- All presets have prepared cannabis fat substitutions within the guided cooking steps, including added measured recipe fats for oat bites, chia pudding and egg bites. These recipes remain drafts awaiting cook testing.
- 29 regression checks pass. No iPhone purchase success or public-release readiness is claimed by these code checks.

## Model upgrade — October 24
- Supersedes the earlier 2.5-model entries: Gemini 3.5 Flash-Lite is deployed to development and production for recognition and recipes.
- Verified a production operator request reports the new model and returns a complete recipe. Improved full ingredient-list instructions, boxed-mix substitutions and missing-staple handling.
- 31 automated checks, production build, iOS sync, connected photo-to-recipe flow, sparse pantry tests, account isolation and deletion checks pass.
- Latest code must be built through Codemagic main / ios-testflight before the iPhone receives frontend changes. The server model upgrade is already live.
- Remaining public-release blockers above are not waived by these checks. This is an internal TestFlight candidate, not a verified public-release build.

## Interactive starter onboarding — October 25
- Replaced the scripted scan animation with an interactive, bundled brownie example. No camera, account, AI calls or allowance required.
- Added ingredient explanations, recipe reveal, optional step/timer preview and shared BatchPlanner example. Sample calculator inputs are never stored as the user's batch.
- Stable onboarding-example-v1 record saves My first brownies without duplicates. Guest starter merges into the local signed-in collection without overwriting existing records. Cloud synchronization of this imported starter remains dependent on a subsequent ordinary save.
- Progress and custom preferences persist locally. Paywall purchase/dismissal returns to My Kitchen with Make this recipe and Explore recipes.
- Trial duration is derived from the store offer; loading retry, mobile spacing and revised offer copy included.
- Playwright verified welcome/adult/example/ingredient interaction/recipe reveal/save/skip/paywall dismissal/My Kitchen/reload persistence, at 390x844; no browser console errors. Prior browser checks covered multi-select, autocomplete and calculator results. Optional preview interactions and full native flows still require the complete release matrix; not claiming every feature was exercised this run.
- 35 automated checks, TypeScript, production build and Capacitor iOS sync passed.
- Funnel events currently stay on device only (bounded 100-event list, no private ingredient content). This is diagnostic instrumentation, not a deployed aggregate conversion dashboard. RevenueCat remains the verified billing source.
- Still outstanding before public release: native camera/StoreKit/sign-in testing, Apple authorization revocation, final disclosures/screenshots, cook testing and review of cannabinoid calculator classification. This is a TestFlight candidate.

## Dietary examples, consent and calories
- Added classic, vegan, gluten-free and keto starter choices with matching existing imagery and recipes. THC/CBD example remains separate from saved personal batch inputs.
- Removed model/provider names from main app screens. Optional explicit AI-sharing permission can be granted in preferences and remembered; privacy disclosure remains linked.
- Added Prefer organic as a sourcing preference, separate from hard dietary filtering; forwarded to generation without asserting certification.
- Added local approximate calorie-per-serving display to recipe and example views. Unknown ingredients, package-dependent amounts and unsupported units return details-needed, never zero. Generic household-unit estimates are not brand-specific nutrition analysis.
- Production build, 37 automated tests and iOS sync passed. Browser verified vegan example selection and reveal, then save to preferences with organic option present.
- Remains a TestFlight candidate; the prior public-release blockers above still apply.

## Preference conflict and paywall review — October 25
- Replaced hard dietary dead end with an explicit per-recipe override. Saved diets/exclusions remain intact. Allergy warnings remain visible; generated recipe notes record the override. Pantry suggestions also use the one-recipe override after a failed request.
- Preset recipes remain openable with their declared allergen information.
- Fixed localhost authentication timing before generation. Playwright initially reproduced a server sign-in error; after repair a real request with Vegan + Carnivore saved and butter entered returned Easy garlic bread successfully.
- Shared feature-specific camera/leaf/book icons and benefit copy across preview/native paywalls. Preserved localized native prices, verified trial eligibility, renewal terms, restore, dismissal and duplicate-purchase protection. No conversion lift claimed without measured cohorts.
- Corrected Home/Back navigation and added top safe-area padding. The conflict notice scrolls into view and replaces the duplicate generation CTA.
- Playwright checked conflict notice, real override generation, annual/weekly preview selection, dismissal to Kitchen and 390x844 paywall layout. Existing 37 automated tests pass. This does not verify native camera, real StoreKit purchases, account revocation or all release requirements.
- Apple review guidelines reviewed: subscriptions must be clearly described; final store disclosures, physical-device regression and existing release blockers still required. Not a claim of guaranteed approval or full public-release readiness.

## Recipe-integrated infusions and branding — October 25
- Featured Cannabis butter and Cannabis oil preparation guides on Create and at the top of the searchable recipe library. They are separate from AI culinary templates; preparation batches are not consumption servings.
- Recipe planner shows the actual recipe fat requirement. Flower calculations accept recovered infusion weight and weight used in the recipe; only that fraction contributes to recipe estimates. Unknown labels stay unknown; no silent recovery assumption or personalized flower-dose recommendation.
- Saved infusion can be selected in a later recipe. Cooking mode exposes its quantities and theoretical/estimated results. Existing records remain readable.
- Playwright verified saving a 100 g infusion, reusing it in garlic bread with 10 g used, reviewing correct theoretical estimates and opening the cooking summary. No browser console errors in the final run. 39 automated tests pass.
- Icon: built-in imagegen; lime drop with cannabis leaf negative space on deep plum. Final source public/images/infusekit-icon-v3.png. Exported 1024x1024 sRGB RGB PNG with no alpha; checked at 60px. Rejected bowl/chef-hat assets are not used.
- Final icon prompt: 'One bespoke bold oil droplet emblem with a recognizable cannabis leaf cut out in negative space; luminous acid-lime on midnight plum; restrained highlight; contemporary adult lifestyle brand; clear at 40px; no words, chef hat, utensils, frame or outer rounded corners.'
- Preparation reference: https://ardentcannabis.com/2023/05/09/how-to-make-cannabis-infused-butter/ ; oil guidance follows appliance activation/infusion instructions rather than inventing universal settings. Neither guide is cook-tested. No manufacturer potency/recovery guarantees adopted.
- Policy reference: https://developer.apple.com/app-store/review/guidelines/ (1.4.2, 1.4.3). Calculator classification remains material uncertainty. Public release still needs native camera/auth/purchase tests, Apple authorization revocation, final metadata/disclosures and recipe validation. Revenue and approval are not guaranteed.
