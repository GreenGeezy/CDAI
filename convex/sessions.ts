import {internalMutation} from './_generated/server';
import {v} from 'convex/values';
// Bounds how many account-free installation sessions can be created per hour.
export function hourlyLimit(){const value=Number(process.env.INSTALL_SESSIONS_PER_HOUR??'300');return Number.isInteger(value)&&value>0&&value<=100000?value:300}
export const admit=internalMutation({args:{},returns:v.null(),handler:async ctx=>{
 const now=Date.now(),hour=new Date(now).toISOString().slice(0,13);
 const stale=await ctx.db.query('sessionAdmissions').withIndex('by_hour',q=>q.lt('hour',new Date(now-48*3600000).toISOString().slice(0,13))).take(10);
 for(const row of stale)await ctx.db.delete(row._id);
 const row=await ctx.db.query('sessionAdmissions').withIndex('by_hour',q=>q.eq('hour',hour)).unique();
 if(row&&row.count>=hourlyLimit())throw Error('InfuseKit is busy. Please try again shortly.');
 if(row)await ctx.db.patch(row._id,{count:row.count+1});else await ctx.db.insert('sessionAdmissions',{hour,count:1});
 return null;
}});
