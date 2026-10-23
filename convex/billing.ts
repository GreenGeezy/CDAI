import {action,internalMutation} from './_generated/server';
import {internal} from './_generated/api';
import {v} from 'convex/values';
// Only server-to-server verified state can grant cloud access.
export const applyVerified=internalMutation({args:{owner:v.string(),expiresAt:v.number(),trial:v.boolean(),trialStartedAt:v.optional(v.number()),eventId:v.optional(v.string())},handler:async(ctx,args)=>{
 if(args.eventId){const prior=await ctx.db.query('billingEvents').withIndex('by_event',q=>q.eq('eventId',args.eventId!)).unique();if(prior)return;await ctx.db.insert('billingEvents',{eventId:args.eventId,receivedAt:Date.now()});}
 const old=await ctx.db.query('entitlements').withIndex('by_owner',q=>q.eq('owner',args.owner)).unique();
 const value={owner:args.owner,expiresAt:args.expiresAt,trial:args.trial,...(args.trialStartedAt===undefined?{}:{trialStartedAt:args.trialStartedAt})};
 if(old)await ctx.db.replace(old._id,value);else await ctx.db.insert('entitlements',value);
}});
export const reconcile=action({args:{},handler:async(ctx):Promise<{active:boolean}>=>{
 const identity=await ctx.auth.getUserIdentity();if(!identity)throw Error('Sign in to refresh your subscription.');
 const key=process.env.REVENUECAT_SECRET_KEY;if(!key)throw Error('Subscription verification is not configured yet.');
 const response=await fetch('https://api.revenuecat.com/v1/subscribers/'+encodeURIComponent(identity.subject),{headers:{Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Could not verify subscription. Try again later.');
 const data=await response.json();const entitlement=data.subscriber?.entitlements?.pro;
 const expiry=entitlement?.expires_date?Date.parse(entitlement.expires_date):0;
 const product=entitlement?.product_identifier;const subscription=product?data.subscriber?.subscriptions?.[product]:null;
 const trial=subscription?.period_type==='trial';const start=subscription?.purchase_date?Date.parse(subscription.purchase_date):undefined;
 await ctx.runMutation(internal.billing.applyVerified,{owner:identity.subject,expiresAt:Number.isFinite(expiry)?expiry:0,trial,...(start&&Number.isFinite(start)?{trialStartedAt:start}:{})});
 return {active:Number.isFinite(expiry)&&expiry>Date.now()};
}});
