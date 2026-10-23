import {internalMutation} from './_generated/server';
import {v} from 'convex/values';
import {allowance} from './allowance';
// Conservative reservations are retained on failure: provider billing can occur
// even if the client never receives a response. Customer allowance is separate.
export const reserve=internalMutation({args:{owner:v.string(),requestId:v.string()},handler:async(ctx,{owner,requestId})=>{
 const prior=await ctx.db.query('requests').withIndex('by_request',q=>q.eq('owner',owner).eq('requestId',requestId)).unique();if(prior)throw new Error('Request already submitted.');
 const now=Date.now();const history=await ctx.db.query('requests').withIndex('by_owner',q=>q.eq('owner',owner)).collect();
 const entitlement=await ctx.db.query('entitlements').withIndex('by_owner',q=>q.eq('owner',owner)).unique();
 if(allowance(history,entitlement,now).remaining===0)throw new Error('Your recipe allowance has been reached.');
 const month=new Date(now).toISOString().slice(0,7);const budget=await ctx.db.query('budgets').withIndex('by_month',q=>q.eq('month',month)).unique();
 const cents=5;if((budget?.reservedCents??0)+cents>500)throw new Error('AI is temporarily at capacity. Your saved recipes remain available.');
 if(budget)await ctx.db.patch(budget._id,{reservedCents:budget.reservedCents+cents});else await ctx.db.insert('budgets',{month,reservedCents:cents});
 return ctx.db.insert('requests',{owner,requestId,status:'pending',createdAt:now,reservedCents:cents});
}});
export const settle=internalMutation({args:{id:v.id('requests'),success:v.boolean()},handler:async(ctx,{id,success})=>{const row=await ctx.db.get(id);if(row?.status==='pending')await ctx.db.patch(id,{status:success?'success':'failed'});}});
