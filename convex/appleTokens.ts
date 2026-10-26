import {action,internalAction,internalMutation,internalQuery} from './_generated/server';
import {internal} from './_generated/api';
import {getAuthUserId} from '@convex-dev/auth/server';
import {v} from 'convex/values';
import {SignJWT,importPKCS8,createRemoteJWKSet,jwtVerify} from 'jose';

const clientId='com.agcomsolutions.infusekit';
const appleKeys=createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys'));
async function clientSecret(){
 const {APPLE_SIGNIN_KEY_ID:keyId,APPLE_SIGNIN_TEAM_ID:teamId,APPLE_SIGNIN_PRIVATE_KEY:pem}=process.env;
 if(!keyId||!teamId||!pem)throw Error('Account deletion is temporarily unavailable. Contact infusekitapp@gmail.com.');
 const key=await importPKCS8(pem.replace(/\\n/g,'\n'),'ES256');
 return new SignJWT({}).setProtectedHeader({alg:'ES256',kid:keyId}).setIssuer(teamId).setSubject(clientId).setAudience('https://appleid.apple.com').setIssuedAt().setExpirationTime('5m').sign(key);
}
export const appleAccount=internalQuery({args:{owner:v.id('users')},returns:v.union(v.string(),v.null()),handler:async(ctx,{owner})=>{
 const accounts=await ctx.db.query('authAccounts').withIndex('userIdAndProvider',q=>q.eq('userId',owner)).take(20);
 return accounts.find(a=>a.provider==='apple-native')?.providerAccountId??null;
}});
export const deleteAccount=action({args:{authorizationCode:v.optional(v.string()),identityToken:v.optional(v.string()),nonce:v.optional(v.string())},returns:v.object({requiresReauthentication:v.boolean()}),handler:async(ctx,args):Promise<{requiresReauthentication:boolean}>=>{
 const owner=await getAuthUserId(ctx);if(!owner)throw Error('Sign in to delete your account.');
 const subject=await ctx.runQuery(internal.appleTokens.appleAccount,{owner});
 if(!subject){await ctx.runMutation(internal.account.queueDeletion,{owner});return {requiresReauthentication:false};}
 if(!args.authorizationCode||!args.identityToken||!args.nonce)return {requiresReauthentication:true};
 if(args.authorizationCode.length>4096||args.identityToken.length>12000||args.nonce.length!==72)throw Error('Invalid Apple authorization.');
 const verified=await jwtVerify(args.identityToken,appleKeys,{issuer:'https://appleid.apple.com',audience:clientId,algorithms:['RS256'],maxTokenAge:'10m'});
 if(verified.payload.sub!==subject||verified.payload.nonce!==args.nonce)throw Error('Use the Apple account connected to InfuseKit.');
 await ctx.runMutation(internal.appleNative.consume,{nonce:args.nonce});
 const response=await fetch('https://appleid.apple.com/auth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:await clientSecret(),code:args.authorizationCode,grant_type:'authorization_code'}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Could not confirm Apple authorization. Please try deleting again.');
 const result=await response.json();
 if(typeof result.id_token!=='string'||typeof result.refresh_token!=='string')throw Error('Apple authorization was incomplete. Please retry.');
 const exchanged=await jwtVerify(result.id_token,appleKeys,{issuer:'https://appleid.apple.com',audience:clientId,algorithms:['RS256']});
 if(exchanged.payload.sub!==subject)throw Error('Apple account did not match.');
 // Short-lived server-only token survives retries; never returned to the device.
 await ctx.runMutation(internal.account.queueDeletion,{owner,appleRefreshToken:result.refresh_token});
 return {requiresReauthentication:false};
}});
export const deletion=internalQuery({args:{id:v.id('deletionJobs')},returns:v.union(v.object({token:v.optional(v.string()),attempts:v.number()}),v.null()),handler:async(ctx,{id})=>{
 const job=await ctx.db.get(id);return job?{token:job.appleRefreshToken,attempts:job.revocationAttempts??0}:null;
}});
export const revoked=internalMutation({args:{id:v.id('deletionJobs')},returns:v.null(),handler:async(ctx,{id})=>{
 if(await ctx.db.get(id)){await ctx.db.patch(id,{appleRefreshToken:undefined});await ctx.scheduler.runAfter(0,internal.account.erase,{id});}return null;
}});
export const retry=internalMutation({args:{id:v.id('deletionJobs')},returns:v.null(),handler:async(ctx,{id})=>{
 const job=await ctx.db.get(id);if(!job)return null;const attempts=(job.revocationAttempts??0)+1;
 await ctx.db.patch(id,{revocationAttempts:attempts});
 await ctx.scheduler.runAfter(Math.min(24*3600000,60000*2**Math.min(attempts,10)),internal.appleTokens.revoke,{id});return null;
}});
export const revoke=internalAction({args:{id:v.id('deletionJobs')},returns:v.null(),handler:async(ctx,{id})=>{
 const job=await ctx.runQuery(internal.appleTokens.deletion,{id});if(!job)return null;
 if(!job.token){await ctx.runMutation(internal.appleTokens.revoked,{id});return null;}
 try{
  const response=await fetch('https://appleid.apple.com/auth/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:await clientSecret(),token:job.token,token_type_hint:'refresh_token'}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Apple revocation failed');
  await ctx.runMutation(internal.appleTokens.revoked,{id});
 }catch{console.error('Apple account revocation pending retry');await ctx.runMutation(internal.appleTokens.retry,{id});}
 return null;
}});
