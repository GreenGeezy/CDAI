# InfuseKit

React, TypeScript, Capacitor 8 and Convex cooking application with RevenueCat subscriptions. Android work is isolated on `codex/android`; the iOS release remains on `main`.

## Development

Use Node 22, `npm ci`, then `npm run dev`. Copy `.env.example` to a local environment file and supply public client configuration. `npm run build` checks TypeScript and builds the web app. `node --test tests/*.test.mjs` runs regression checks. `npx convex dev --once` checks and deploys the development backend. Production deployment is separate.

## Android release

See ANDROID_RELEASE.md for the build workflow and outstanding acceptance checks. Codemagic app: InfuseKit Android. Workflow: `android-internal`. Branch: `codex/android`. A successful build does not establish that installed-device Google sign-in or Play purchases work.

## Credentials and budget

Keep OpenRouter, RevenueCat REST, signing and demo credentials in server settings or protected build storage. Only public SDK keys and the Google token audience belong in the client. `.private/`, `.tools/` and local environment files are ignored.

The shared AI ceiling is configured with `AI_MONTHLY_BUDGET_USD`, capped at $25/month across both platforms. Verify the provider-side spending limit separately. Failed calls retain conservative reservations. Pro does not grant unlimited AI.

## Website and artwork

The Astro website under `website/` requires Node 24. Google Play copy is in `scripts/google-play-copy.json`. Artwork and submission evidence are in ignored `output/google-play/`. Screenshots must come from verified Android screens; generated culinary artwork is used only for the feature graphic.
