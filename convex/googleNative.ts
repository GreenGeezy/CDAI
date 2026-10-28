import {action,internalMutation} from './_generated/server';
import {internal} from './_generated/api';
import {v} from 'convex/values';

export const begin=action({args:{},returns:v.object({nonce:v.string()}),handler:async ctx=>{
 const nonce=crypto.randomUUID()+crypto.randomUUID();
 await ctx.runMutation(internal.googleNative.issue,{nonce});
 return {nonce};
}});
export const issue=internalMutation({args:{nonce:v.string()},returns:v.null(),handler:async(ctx,{nonce})=>{
 const now=Date.now();
 const live=await ctx.db.query('googleChallenges').withIndex('by_expiresAt',q=>q.gte('expiresAt',now).lte('expiresAt',now+5*60000)).take(200);
 if(live.length>=200)throw Error('Sign-in is busy. Try again shortly.');
 const id=await ctx.db.insert('googleChallenges',{nonce,expiresAt:now+5*60000});
 await ctx.scheduler.runAfter(5*60000,internal.googleNative.expire,{id});
 return null;
}});
export const expire=internalMutation({args:{id:v.id('googleChallenges')},returns:v.null(),handler:async(ctx,{id})=>{if(await ctx.db.get(id))await ctx.db.delete(id);return null;}});
export const consume=internalMutation({args:{nonce:v.string()},returns:v.null(),handler:async(ctx,{nonce})=>{
 const row=await ctx.db.query('googleChallenges').withIndex('by_nonce',q=>q.eq('nonce',nonce)).unique();
 if(!row||row.expiresAt<=Date.now())throw Error('Sign-in expired. Try again.');
 await ctx.db.delete(row._id);return null;
}});
