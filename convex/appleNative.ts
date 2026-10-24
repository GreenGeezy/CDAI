import {action,internalMutation} from './_generated/server';
import {internal} from './_generated/api';
import {v} from 'convex/values';

export const begin=action({args:{},returns:v.object({nonce:v.string()}),handler:async ctx=>{
 const nonce=crypto.randomUUID()+crypto.randomUUID();
 await ctx.runMutation(internal.appleNative.issue,{nonce});
 return {nonce};
}});
export const issue=internalMutation({args:{nonce:v.string()},returns:v.null(),handler:async(ctx,{nonce})=>{
 const expired=await ctx.db.query('signInChallenges').withIndex('by_expiresAt',q=>q.lt('expiresAt',Date.now())).take(100);
 for(const row of expired)await ctx.db.delete(row._id);
 const recent=await ctx.db.query('signInChallenges').withIndex('by_expiresAt',q=>q.gte('expiresAt',Date.now())).take(200);
 if(recent.length>=200)throw Error('Sign-in is busy. Please try again shortly.');
 const id=await ctx.db.insert('signInChallenges',{nonce,expiresAt:Date.now()+5*60000});
 await ctx.scheduler.runAfter(5*60000,internal.appleNative.expire,{id});
 return null;
}});
export const expire=internalMutation({args:{id:v.id('signInChallenges')},returns:v.null(),handler:async(ctx,{id})=>{if(await ctx.db.get(id))await ctx.db.delete(id);return null;}});
export const consume=internalMutation({args:{nonce:v.string()},returns:v.null(),handler:async(ctx,{nonce})=>{
 const challenge=await ctx.db.query('signInChallenges').withIndex('by_nonce',q=>q.eq('nonce',nonce)).unique();
 if(!challenge||challenge.expiresAt<Date.now())throw Error('Sign-in expired. Please try again.');
 await ctx.db.delete(challenge._id);
 return null;
}});
