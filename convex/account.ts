import {query,mutation,internalMutation,internalQuery} from './_generated/server';
import {internal} from './_generated/api';
import {getAuthUserId} from '@convex-dev/auth/server';
import {v} from 'convex/values';
import type {QueryCtx,MutationCtx} from './_generated/server';
export async function activeUser(ctx:QueryCtx|MutationCtx){
 const id=await getAuthUserId(ctx);if(!id||!await ctx.db.get(id))return null;
 return await ctx.db.query('deletionJobs').withIndex('by_owner',q=>q.eq('owner',id)).unique()?null:id;
}
export const identity=query({args:{},returns:v.union(v.id('users'),v.null()),handler:activeUser});
export const active=internalQuery({args:{},returns:v.union(v.id('users'),v.null()),handler:activeUser});
// Older installed builds call this mutation. Never silently remove Apple-linked
// accounts before revocation; direct them to the updated deletion flow.
export const requestDeletion=mutation({args:{},returns:v.null(),handler:async ctx=>{
 const owner=await getAuthUserId(ctx);if(!owner)throw Error('Sign in to delete your account.');
 const apple=await ctx.db.query('authAccounts').withIndex('userIdAndProvider',q=>q.eq('userId',owner).eq('provider','apple-native')).first();
 if(apple)throw Error('Update InfuseKit to confirm Apple account deletion, or contact infusekitapp@gmail.com.');
 const prior=await ctx.db.query('deletionJobs').withIndex('by_owner',q=>q.eq('owner',owner)).unique();
 if(!prior){const id=await ctx.db.insert('deletionJobs',{owner,createdAt:Date.now()});await ctx.scheduler.runAfter(0,internal.account.erase,{id});}
 return null;
}});
export const queueDeletion=internalMutation({args:{owner:v.id('users'),appleRefreshToken:v.optional(v.string())},returns:v.null(),handler:async(ctx,{owner,appleRefreshToken})=>{
 const prior=await ctx.db.query('deletionJobs').withIndex('by_owner',q=>q.eq('owner',owner)).unique();
 if(!prior){const id=await ctx.db.insert('deletionJobs',{owner,createdAt:Date.now(),...(appleRefreshToken?{appleRefreshToken}:{})});await ctx.scheduler.runAfter(0,appleRefreshToken?internal.appleTokens.revoke:internal.account.erase,{id});}
 return null;
}});
export const erase=internalMutation({args:{id:v.id('deletionJobs')},returns:v.null(),handler:async(ctx,{id})=>{
 const job=await ctx.db.get(id);if(!job||job.appleRefreshToken)return null;const owner=job.owner;
 // Bounded, retryable stages keep deletion within transaction limits.
 for(const table of ['batches','reports','requests','entitlements'] as const){
  const rows=await ctx.db.query(table).withIndex('by_owner',q=>q.eq('owner',owner)).take(100);
  // Usage counted against a store subscription is kept without its owner, so erasing
  // and restoring cannot reset that subscription's allowance. It holds no content.
  for(const row of rows){if(table==='requests'&&'chain' in row&&row.chain)await ctx.db.patch(row._id,{owner:'erased'});else await ctx.db.delete(row._id)}
  if(rows.length){await ctx.scheduler.runAfter(0,internal.account.erase,{id});return null;}
 }
 const sessions=await ctx.db.query('authSessions').withIndex('userId',q=>q.eq('userId',owner)).take(20);
 for(const session of sessions){
  const tokens=await ctx.db.query('authRefreshTokens').withIndex('sessionId',q=>q.eq('sessionId',session._id)).take(100);
  for(const token of tokens)await ctx.db.delete(token._id);
  if(tokens.length===100){await ctx.scheduler.runAfter(0,internal.account.erase,{id});return null;}
  await ctx.db.delete(session._id);
 }
 if(sessions.length){await ctx.scheduler.runAfter(0,internal.account.erase,{id});return null;}
 const accounts=await ctx.db.query('authAccounts').withIndex('userIdAndProvider',q=>q.eq('userId',owner)).take(20);
 for(const account of accounts){
  const codes=await ctx.db.query('authVerificationCodes').withIndex('accountId',q=>q.eq('accountId',account._id)).take(100);
  for(const code of codes)await ctx.db.delete(code._id);
  if(codes.length===100){await ctx.scheduler.runAfter(0,internal.account.erase,{id});return null;}
  await ctx.db.delete(account._id);
 }
 if(accounts.length){await ctx.scheduler.runAfter(0,internal.account.erase,{id});return null;}
 if(await ctx.db.get(owner))await ctx.db.delete(owner);
 await ctx.db.delete(id);return null;
}});
