import {mutation,internalQuery} from './_generated/server';
import {activeUser} from './account';
import {v} from 'convex/values';
const events=['example_started','starter_saved','return_to_recipe','paywall_viewed','purchase_started','purchase_completed','restore_started','restore_completed','recipe_saved','recipe_created','onboarding_completed'] as const;
export const record=mutation({args:{event:v.string(),platform:v.union(v.literal('android'),v.literal('ios'))},returns:v.null(),handler:async(ctx,{event,platform})=>{
 const owner=await activeUser(ctx);if(!owner||!events.includes(event as typeof events[number]))return null;
 const demo=await ctx.db.query('authAccounts').withIndex('userIdAndProvider',q=>q.eq('userId',owner).eq('provider','review-demo')).first();if(demo)return null;
 const day=new Date().toISOString().slice(0,10);
 const row=await ctx.db.query('funnelCounts').withIndex('by_day_event_platform',q=>q.eq('day',day).eq('event',event).eq('platform',platform)).unique();
 if(row)await ctx.db.patch(row._id,{count:row.count+1});else await ctx.db.insert('funnelCounts',{day,event,platform,count:1});
 return null;
}});
export const daily=internalQuery({args:{day:v.string()},returns:v.array(v.object({event:v.string(),platform:v.string(),count:v.number()})),handler:async(ctx,{day})=>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Invalid day');
 const rows=await ctx.db.query('funnelCounts').withIndex('by_day_event_platform',q=>q.eq('day',day)).take(30);
 return rows.map(({event,platform,count})=>({event,platform,count}));
}});
