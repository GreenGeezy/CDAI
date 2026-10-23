# InfuseKit implementation handoff

## Completed locally
- Git initialized; original prototype tagged `prototype-edition-8`.
- Astro landing, privacy, terms, support and deletion pages created under `website/`.
- Cannabinoid calculator removed from the active interface; archived source is retained in Git.
- Provider-cost settlement releases unused reservations for known charges; ambiguous charges remain reserved.
- Pending requests continue consuming allowance until settled, preventing timeout-based bypass.
- Codemagic iOS/TestFlight and Android bundle workflows drafted; Android release signing reads Codemagic secrets.
- Photo re-encoding utility prepares bounded JPEGs without original metadata.

## External steps still required
- CDAI privacy confirmed in GitHub; baseline and implementation pushed to main.
- Deploy website to Cloudflare Pages; then add explicit Hostinger `infusekit` CNAME.
- Configure Codemagic `infusekit_ios` environment group and signing; configure `infusekit_upload` Android signing identity.
- Create InfuseKit App Store Connect record and live subscription products.
- Complete and test Apple/Google authentication, real image recognition, recipe confirmation, purchases and account deletion.
- Replace prelaunch privacy/terms disclosures with actual connected-app data handling before connected testing.
- Existing conservative five-cent request reservation still needs a verified upper-bound model-cost check before production traffic.

Browser access recovered on retry. GitHub identity verification completed by the user. Cloudflare Pages project infusekit created; static website upload is in progress.

Do not claim the app is production-ready or that a signed TestFlight build exists. Hostinger infusekit CNAME points to infusekit.pages.dev, TTL 300. Existing records preserved.

## Connected photo build — October 23
- Live vision:recognize deployed to Convex development using server-only OpenRouter key, authenticated guest pilot, bounded image payloads, explicit consent and one transient-error retry.
- Backend smoke test passed: actual pantry image recognized, then confirmed ingredient text produced a recipe.
- Browser recognition passed after a transient provider failure; friendly retry UI added.
- Native camera and library options use Capacitor Camera; iOS usage descriptions added. Real-device TestFlight verification remains outstanding.
- Six searchable dietary presets with generated illustrative photography added. Recipes remain original drafts pending kitchen testing.
- Website redesigned and deployed; HTTPS, HSTS, CSP and other headers verified live.
- Browser subscriptions remain simulated; no live billing completion is claimed.
