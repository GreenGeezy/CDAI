import {internalMutation} from './_generated/server';
import {v,ConvexError} from 'convex/values';
import {allowance} from './allowance';
import {settledCents} from './costAccounting';
export function monthlyLimitCents(){const value=Number(process.env.AI_MONTHLY_BUDGET_USD??'25');if(!Number.isFinite(value)||value<=0||value>25)throw Error('Invalid AI budget setting.');return Math.floor(value*100)}
// Conservative reservations are retained on failure: provider billing can occur
// even if the client never receives a response. Customer allowance is separate.
// Share of the monthly cap that account-free installations without a verified
// subscription may use, so new sessions cannot exhaust capacity paid customers rely on.
export function freeShare(){const value=Number(process.env.AI_FREE_SHARE??'0.4');return Number.isFinite(value)&&value>=0&&value<=1?value:0.4}
export const reserve=internalMutation({args:{owner:v.string(),requestId:v.string()},handler:async(ctx,{owner,requestId})=>{
 if(owner!=='internal-pilot'){
  const userId=ctx.db.normalizeId('users',owner);
  if(!userId||!await ctx.db.get(userId)||await ctx.db.query('deletionJobs').withIndex('by_owner',q=>q.eq('owner',userId)).unique())throw Error('Your session is still connecting. Please try again.');
 }
 const prior=await ctx.db.query('requests').withIndex('by_request',q=>q.eq('owner',owner).eq('requestId',requestId)).unique();if(prior)throw new Error('Request already submitted.');
 const now=Date.now();const recent=await ctx.db.query('requests').withIndex('by_owner_createdAt',q=>q.eq('owner',owner).gt('createdAt',now-60000).lte('createdAt',now)).take(6);
 if(recent.length>=6)throw new Error('Please wait a minute before trying again.');
 const entitlement=await ctx.db.query('entitlements').withIndex('by_owner',q=>q.eq('owner',owner)).unique();
 const active=!!entitlement&&entitlement.expiresAt>now;
 const since=active?(entitlement!.trial?(entitlement!.trialStartedAt??0):now-30*86400000):0;
 // Trial and paid usage follows the verified store subscription, not the installation,
 // so reinstalling or restoring on another device cannot multiply the allowance.
 const chain=active?entitlement!.chain:undefined;
 const history=(await Promise.all((['success','pending'] as const).map(status=>chain
  ?ctx.db.query('requests').withIndex('by_chain_status_createdAt',q=>q.eq('chain',chain).eq('status',status).gte('createdAt',since).lte('createdAt',now)).take(21)
  :ctx.db.query('requests').withIndex('by_owner_status_createdAt',q=>q.eq('owner',owner).eq('status',status).gte('createdAt',since).lte('createdAt',now)).take(21)))).flat();
 const free=owner!=='internal-pilot'&&!active;
 if(owner!=='internal-pilot'&&allowance(history,entitlement,now).remaining===0)throw new ConvexError({code:'ALLOWANCE_REACHED',message:'Your included AI recipes have been used. Choose a recipe below or view Pro plans.'});
 const month=new Date(now).toISOString().slice(0,7);const budget=await ctx.db.query('budgets').withIndex('by_month',q=>q.eq('month',month)).unique();
 const limit=monthlyLimitCents(),cents=5,next=(budget?.reservedCents??0)+cents;
 if(next>limit)throw new ConvexError({code:'CAPACITY',message:'AI is busy right now. You can use the suggested recipes below.'});
 const freeNext=(budget?.freeReservedCents??0)+(free?cents:0);
 if(free&&freeNext>limit*freeShare())throw new ConvexError({code:'CAPACITY',message:'AI is busy right now. You can use the suggested recipes below.'});
 const level=next>=limit?100:next>=limit*.8?80:next>=limit*.5?50:0;
 if(level>(budget?.alertLevel??0)){await ctx.db.insert('budgetAlerts',{month,level,createdAt:now});console.warn(`AI monthly budget reached ${level}%`)}
 if(budget)await ctx.db.patch(budget._id,{reservedCents:next,alertLevel:Math.max(level,budget.alertLevel??0),...(free?{freeReservedCents:freeNext}:{})});else await ctx.db.insert('budgets',{month,reservedCents:next,alertLevel:level,...(free?{freeReservedCents:freeNext}:{})});
 return ctx.db.insert('requests',{owner,requestId,status:'pending',createdAt:now,reservedCents:cents,...(chain?{chain}:{}),...(free?{free:true}:{})});
}});
export const settle=internalMutation({args:{id:v.id('requests'),success:v.boolean(),costUsd:v.optional(v.number())},handler:async(ctx,{id,success,costUsd})=>{
 const row=await ctx.db.get(id);if(!row||row.status!=='pending')return;
 const actual=settledCents(row.reservedCents,costUsd);
 // Settle against the original reservation month, including across midnight UTC.
 const month=new Date(row.createdAt).toISOString().slice(0,7);
 const budget=await ctx.db.query('budgets').withIndex('by_month',q=>q.eq('month',month)).unique();
 if(budget)await ctx.db.patch(budget._id,{reservedCents:Math.max(0,budget.reservedCents-row.reservedCents+actual),...(row.free?{freeReservedCents:Math.max(0,(budget.freeReservedCents??0)-row.reservedCents+actual)}:{})});
 await ctx.db.patch(id,{status:success?'success':'failed',settledCents:actual});
}});
