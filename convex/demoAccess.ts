import {internalMutation} from './_generated/server';
import {internal} from './_generated/api';
import {v} from 'convex/values';

export async function sha256(value:string){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
}
export function equalHash(a:string,b:string){
 if(a.length!==64||b.length!==64)return false;
 let difference=0;for(let i=0;i<64;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);
 return difference===0;
}
export const attempt=internalMutation({args:{key:v.string()},returns:v.boolean(),handler:async(ctx,{key})=>{
 const now=Date.now();
 const global=await ctx.db.query('demoAttempts').withIndex('by_createdAt',q=>q.gte('createdAt',now-15*60000).lte('createdAt',now)).take(100);
 if(global.length>=100)return false;
 const own=await ctx.db.query('demoAttempts').withIndex('by_key_createdAt',q=>q.eq('key',key).gte('createdAt',now-15*60000).lte('createdAt',now)).take(5);
 if(own.length>=5)return false;
 const id=await ctx.db.insert('demoAttempts',{key,createdAt:now});
 await ctx.scheduler.runAfter(15*60000,internal.demoAccess.expire,{id});
 return true;
}});
export const expire=internalMutation({args:{id:v.id('demoAttempts')},returns:v.null(),handler:async(ctx,{id})=>{if(await ctx.db.get(id))await ctx.db.delete(id);return null;}});
