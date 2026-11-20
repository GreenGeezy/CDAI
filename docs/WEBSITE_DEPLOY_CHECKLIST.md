# Website deploy checklist (infusekit.mastergrowbot.com)

Written November 20, 2026. The redesigned website and App Store legal pages are committed on `fable/account-free-ios` (`6963a1f`, `8df51b7`) but **not live yet**. The live site still shows the old pages, which mention sign-in, cloud sync, Google, Android and AI allowance numbers. Deploy before (or as soon as possible during) App Review.

## How the site is hosted
- Cloudflare Pages project **`infusekit`**, deployed by **direct upload** of `website/dist`. It is not connected to GitHub, so pushing does not deploy.
- DNS: Hostinger CNAME `infusekit` → `infusekit.pages.dev`. No change needed.

## Build (this PC)
This PC has Node 22.11 (Astro needs ≥ 22.23) and no Microsoft Visual C++ runtime, so build with Node 24 and Astro's WebAssembly fallback (already installed in `website/node_modules`, not in `package.json`):

```bash
cd website && NAPI_RS_FORCE_WASI=true npx -y node@24 node_modules/astro/bin/astro.mjs build
```

Installing the Microsoft Visual C++ Redistributable removes the need for `NAPI_RS_FORCE_WASI`.

## Deploy (needs the owner's Cloudflare sign-in)
Either:
1. Cloudflare dashboard → Workers & Pages → `infusekit` → Create deployment → upload the `website/dist` folder to **Production**; or
2. `npx wrangler login` (owner approves in the browser), then
   `npx wrangler pages deploy website/dist --project-name infusekit --branch main`
   (confirm the production branch name shown in the project first).

## Verify after deploy
- `/`, `/privacy`, `/terms`, `/support`, `/delete-account` load over HTTPS.
- `/privacy` says "No account, ever" and names no AI vendor; no page mentions Google, Android, sign-in (other than "no sign-in"), cloud sync or AI allowance numbers.
- Security headers from `_headers` are still present (`curl -sI https://infusekit.mastergrowbot.com/`).

## App Store Connect: App Privacy answers should match the policy
- Purchases (purchase history): app functionality, not linked to identity, not tracking.
- Identifiers (user ID: random installation ID): app functionality.
- User content (photos; other user content for reports and ingredients): app functionality, only when the user chooses.
- Product interaction: daily aggregate counts only, analytics, not linked.
- No name, email, location, contacts, health or advertising data. Not used for tracking.

## After approval
Set `APP_STORE_URL` in `website/src/site.ts` to the App Store product page, rebuild, redeploy. Every "Coming soon" button becomes a download link.
