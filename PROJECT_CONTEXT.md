# Project continuity

- Browser use is enabled and explicitly authorized by the user. Use available browser tools; a transient tool failure is not evidence that browser access is disabled. Retry or diagnose the specific failure without asking the user to re-enable an already enabled setting.
- Continue implementing the approved InfuseKit MVP autonomously within existing authorization. Do not repeat Apple membership verification: organization membership was already verified.
- Convex signup email: agcomsol@gmail.com. The user approved creating the free account and accepting Convex terms.
- Existing developer and RevenueCat accounts are authorized for this app. Keep MasterGrowbot data, identifiers, and entitlements separate.
- AI pilot budget is $5/month. No email marketing to MasterGrowbot users.
- Browser authorization does not guarantee tool availability or override required security handoffs.
- October 23, 2026: user supplied a screenshot confirming Local browser use is On. A tool temporarily returned a disabled-setting error, then `cua.getState()` succeeded on retry. Treat this as a transient tool/session failure, not evidence that the user's setting is off. Retry and reconnect without asking them to enable browser use again.
