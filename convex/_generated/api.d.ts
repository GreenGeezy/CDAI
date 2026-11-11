/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as account from "../account.js";
import type * as ai from "../ai.js";
import type * as aiConfig from "../aiConfig.js";
import type * as allowance from "../allowance.js";
import type * as appleNative from "../appleNative.js";
import type * as appleTokens from "../appleTokens.js";
import type * as auth from "../auth.js";
import type * as batches from "../batches.js";
import type * as billing from "../billing.js";
import type * as budget from "../budget.js";
import type * as costAccounting from "../costAccounting.js";
import type * as demoAccess from "../demoAccess.js";
import type * as funnel from "../funnel.js";
import type * as googleNative from "../googleNative.js";
import type * as http from "../http.js";
import type * as revenuecatState from "../revenuecatState.js";
import type * as sessions from "../sessions.js";
import type * as vision from "../vision.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  account: typeof account;
  ai: typeof ai;
  aiConfig: typeof aiConfig;
  allowance: typeof allowance;
  appleNative: typeof appleNative;
  appleTokens: typeof appleTokens;
  auth: typeof auth;
  batches: typeof batches;
  billing: typeof billing;
  budget: typeof budget;
  costAccounting: typeof costAccounting;
  demoAccess: typeof demoAccess;
  funnel: typeof funnel;
  googleNative: typeof googleNative;
  http: typeof http;
  revenuecatState: typeof revenuecatState;
  sessions: typeof sessions;
  vision: typeof vision;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
