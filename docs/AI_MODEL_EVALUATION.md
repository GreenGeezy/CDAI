# AI model evaluation — October 24, 2026

## Selected and deployed
Production now uses `google/gemini-3.5-flash-lite` for both photo recognition and recipe adaptation, configured centrally in convex/aiConfig.ts. The user explicitly removed the prior 3x price constraint. The existing $5 monthly pilot ceiling remains unchanged. Credentials remain server-side; privacy routing and bounded outputs remain enabled.

OpenRouter lists $0.30 per million input tokens and $2.50 per million output tokens. There is no Gemini 3.8 Flash-Lite entry in the catalogue checked today.

## Actual verification
- Compared 3.1 and 3.5 on peanuts and brownie mix/butter/sugar with identical prompts and routing.
- Selected 3.5 after the corrected prompt returned full ingredient lists, missing ingredients and package-based brownie quantities. 3.1 supplied generic numerical box-mix quantities in that comparison.
- Latest 3.5 recipe samples cost $0.0007679 and $0.0006800, with provider round trips of 1.433 and 1.334 seconds. These are two synthetic samples, not promised latency or cost for every request.
- Pantry image recognition returned flour, cocoa powder, eggs, butter, sugar and vanilla extract. The connected generation flow produced brownies. A deterministic staple check now includes unconfirmed salt in additional ingredients.
- Production operator smoke test confirmed model google/gemini-3.5-flash-lite, valid recipe, 1.228 seconds and $0.0006173 reported provider cost.
- Live authenticated development tests passed both reported pantry cases, actionable exhausted-allowance behavior, account isolation, deletion blocking and forged Apple-token rejection.
- 31 automated tests pass; TypeScript, production web build and iOS package synchronization pass.

## Limits
This small sample does not prove the best model universally, food safety, retention, conversion, five-star ratings or profit. Store commissions, refunds, backend costs and acquisition must be included in business margins. Photos cannot establish potency or allergen absence. Recipes still require cook testing. Physical iPhone camera, Apple sign-in and StoreKit transactions must be verified on the new TestFlight build.

No automatic cross-model fallback is enabled. Recipe and vision output remain capped at 1,200 and 700 tokens. Failed recipe generation does not consume the customer's recipe allowance. Catalogue recipes and deterministic calculations remain available without AI.

Sources:
https://openrouter.ai/api/v1/models
https://openrouter.ai/google/gemini-3.5-flash-lite
https://openrouter.ai/google/gemini-3.1-flash-lite
