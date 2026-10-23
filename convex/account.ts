import {query} from './_generated/server';
export const identity=query({args:{},handler:async ctx=>(await ctx.auth.getUserIdentity())?.subject??null});
