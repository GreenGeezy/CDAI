import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';
import {authTables} from '@convex-dev/auth/server';
export default defineSchema({...authTables,
 signInChallenges:defineTable({nonce:v.string(),expiresAt:v.number()}).index('by_nonce',['nonce']).index('by_expiresAt',['expiresAt']),
 batches:defineTable({owner:v.string(),name:v.string(),notes:v.string(),createdAt:v.number(),snapshot:v.optional(v.string()),calculationVersion:v.optional(v.number())}).index('by_owner',['owner']),
 reports:defineTable({owner:v.string(),message:v.string(),createdAt:v.number()}).index('by_owner',['owner']),
 deletionJobs:defineTable({owner:v.id('users'),createdAt:v.number(),appleRefreshToken:v.optional(v.string()),revocationAttempts:v.optional(v.number())}).index('by_owner',['owner']),
 budgets:defineTable({month:v.string(),reservedCents:v.number()}).index('by_month',['month']),
 requests:defineTable({owner:v.string(),requestId:v.string(),status:v.union(v.literal('pending'),v.literal('success'),v.literal('failed')),createdAt:v.number(),reservedCents:v.number(),settledCents:v.optional(v.number())}).index('by_owner',['owner']).index('by_request',['owner','requestId']).index('by_owner_createdAt',['owner','createdAt']).index('by_owner_status_createdAt',['owner','status','createdAt']),
 entitlements:defineTable({owner:v.string(),expiresAt:v.number(),trial:v.boolean(),trialStartedAt:v.optional(v.number()),verifiedAt:v.optional(v.number())}).index('by_owner',['owner']),
 billingEvents:defineTable({eventId:v.string(),receivedAt:v.number()}).index('by_event',['eventId'])
});
