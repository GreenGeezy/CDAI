import {action,internalMutation} from './_generated/server';
import {internal} from './_generated/api';
import {v} from 'convex/values';
import {verifiedAccess} from './revenuecatState';
// Only server-to-server verified state can grant cloud access.
export const applyVerified=internalMutation({args:{owner:v.string(),expiresAt:v.number(),trial:v.boolean(),trialStartedAt:v.optional(v.number()),eventId:v.optional(v.string())},handler:async(ctx,args)=>{
 if(args.eventId){const prior=await ctx.db.query('billingEvents').withIndex('by_event',q=>q.eq('eventId',args.eventId!)).unique();if(prior)return;await ctx.db.insert('billingEvents',{eventId:args.eventId,receivedAt:Date.now()});}
 const old=await ctx.db.query('entitlements').withIndex('by_owner',q=>q.eq('owner',args.owner)).unique();
 const value={owner:args.owner,expiresAt:args.expiresAt,trial:args.trial,verifiedAt:Date.now(),...(args.trialStartedAt===undefined?{}:{trialStartedAt:args.trialStartedAt})};
 if(old)await ctx.db.replace(old._id,value);else await ctx.db.insert('entitlements',value);
}});
export const reconcile=action({args:{},returns:v.object({active:v.boolean()}),handler:async(ctx):Promise<{active:boolean}>=>{
 const owner=await ctx.runQuery(internal.account.active,{});if(!owner)throw Error('Sign in to refresh your subscription.');
 const key=process.env.REVENUECAT_SECRET_KEY;if(!key)throw Error('Subscription verification is not configured yet.');
 const base='https://api.revenuecat.com/v2/projects/proj0b7d159b/customers/'+encodeURIComponent(owner);
 async function list(resource:'active_entitlements'|'subscriptions'){
  const items:any[]=[];let cursor:string|undefined;
  for(let page=0;page<10;page++){
   const url=base+'/'+resource+'?limit=100'+(cursor?'&starting_after='+encodeURIComponent(cursor):'');
   const response=await fetch(url,{headers:{Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(15000)});
   if(response.status===404&&page===0)return [];
   if(!response.ok)throw Error('Could not verify subscription. Try again later.');
   const data=await response.json();if(!Array.isArray(data.items))throw Error('Could not verify subscription.');
   items.push(...data.items);if(!data.next_page)return items;
   if(typeof data.next_page!=='string')throw Error('Could not verify subscription.');
   // Extract only the cursor. Never follow an arbitrary provider URL with our key.
   cursor=new URL(data.next_page,'https://api.revenuecat.com').searchParams.get('starting_after')??undefined;
   if(!cursor)throw Error('Could not verify subscription.');
  }
  throw Error('Could not verify subscription. Try again later.');
 }
 const [entitlements,subscriptions]=await Promise.all([list('active_entitlements'),list('subscriptions')]);
 const {active,...state}=verifiedAccess(entitlements,subscriptions,Date.now());
 await ctx.runMutation(internal.billing.applyVerified,{owner,...state});
 return {active};
}});
