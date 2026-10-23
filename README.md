# InfuseKit

React/TypeScript/Capacitor MVP under active implementation.

The current entry point is an isolated design prototype with five simulated scenarios. It makes no backend or billing calls. See PROTOTYPE_REVIEW.md for the walkthrough and DESIGN_RESEARCH.md for the evidence and design decisions. Previous local UI is preserved in src/LegacyApp.tsx.

## Run
`npm install`, then `npm run dev`. `npm run build` checks TypeScript and builds the browser bundle.

## Deployment boundaries
Working brand and bundle identifier are provisional. No store records, purchases, domain registration, or production deployment have been performed. The UI currently includes a clearly labeled, non-purchasable paywall preview. Do not enable checkout until store prices and eligibility are fetched from RevenueCat.

## Secrets
Put `OPENROUTER_API_KEY` exclusively in the Convex server environment. Never expose it through VITE variables or commit it. Use a dedicated OpenRouter key with a $5 monthly limit in addition to the server-side atomic budget ledger.

## Release blockers
Google/Apple OAuth provider credentials and native redirects; RevenueCat purchase integration and real store products; reviewed recipe library; native-device testing; legal pages and store submission. Convex development deployment and the capped server-only OpenRouter key are configured. RevenueCat Test Store products and pricing are configured. Organization enrollment already verified as Agcom Solutions LLC; do not ask the owner to verify it again.

## Verification
Run `node --test tests/*.test.mjs` for calculation and allowance tests. Run `npx convex dev --once` to typecheck and deploy the development backend. The first internal AI smoke test completed successfully; do not treat that as a full quality benchmark.
