import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';
import {authTables} from '@convex-dev/auth/server';
export default defineSchema({...authTables,
 funnelCounts:defineTable({day:v.string(),event:v.string(),platform:v.string(),count:v.number()}).index('by_day_event_platform',['day','event','platform']),
 googleChallenges:defineTable({nonce:v.string(),expiresAt:v.number()}).index('by_nonce',['nonce']).index('by_expiresAt',['expiresAt']),
 demoAttempts:defineTable({key:v.string(),createdAt:v.number()}).index('by_key_createdAt',['key','createdAt']).index('by_createdAt',['createdAt']),
 signInChallenges:defineTable({nonce:v.string(),expiresAt:v.number()}).index('by_nonce',['nonce']).index('by_expiresAt',['expiresAt']),
 batches:defineTable({owner:v.string(),name:v.string(),notes:v.string(),createdAt:v.number(),snapshot:v.optional(v.string()),calculationVersion:v.optional(v.number())}).index('by_owner',['owner']),
 reports:defineTable({owner:v.string(),message:v.string(),createdAt:v.number(),recipeTitle:v.optional(v.string()),recipeSnapshot:v.optional(v.string())}).index('by_owner',['owner']),
 deletionJobs:defineTable({owner:v.id('users'),createdAt:v.number(),appleRefreshToken:v.optional(v.string()),revocationAttempts:v.optional(v.number())}).index('by_owner',['owner']),
 budgets:defineTable({month:v.string(),reservedCents:v.number(),alertLevel:v.optional(v.number()),freeReservedCents:v.optional(v.number())}).index('by_month',['month']),
 budgetAlerts:defineTable({month:v.string(),level:v.number(),createdAt:v.number()}).index('by_month',['month']),
 requests:defineTable({owner:v.string(),requestId:v.string(),status:v.union(v.literal('pending'),v.literal('success'),v.literal('failed')),createdAt:v.number(),reservedCents:v.number(),settledCents:v.optional(v.number()),chain:v.optional(v.string()),free:v.optional(v.boolean())}).index('by_owner',['owner']).index('by_chain_status_createdAt',['chain','status','createdAt']).index('by_request',['owner','requestId']).index('by_owner_createdAt',['owner','createdAt']).index('by_owner_status_createdAt',['owner','status','createdAt']),
 entitlements:defineTable({owner:v.string(),expiresAt:v.number(),trial:v.boolean(),trialStartedAt:v.optional(v.number()),verifiedAt:v.optional(v.number()),chain:v.optional(v.string()),environment:v.optional(v.string())}).index('by_owner',['owner']),
 // Hourly counter that bounds creation of account-free installation sessions.
 sessionAdmissions:defineTable({hour:v.string(),count:v.number()}).index('by_hour',['hour']),
 billingEvents:defineTable({eventId:v.string(),receivedAt:v.number()}).index('by_event',['eventId'])
});
