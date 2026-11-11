import Google from '@auth/core/providers/google';
import Apple from '@auth/core/providers/apple';
import {convexAuth,createAccount} from '@convex-dev/auth/server';
import {Anonymous} from '@convex-dev/auth/providers/Anonymous';
import {ConvexCredentials} from '@convex-dev/auth/providers/ConvexCredentials';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {internal} from './_generated/api';
import {sha256,equalHash} from './demoAccess';
const appleKeys=createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys'));
const nativeApple=ConvexCredentials({id:'apple-native',authorize:async(credentials,ctx)=>{
 const token=credentials.identityToken,nonce=credentials.nonce;
 if(typeof token!=='string'||token.length>12000||typeof nonce!=='string'||nonce.length!==72)throw Error('Invalid sign-in.');
 const {payload}=await jwtVerify(token,appleKeys,{issuer:'https://appleid.apple.com',audience:'com.agcomsolutions.infusekit',algorithms:['RS256'],maxTokenAge:'10m'});
 if(!payload.sub||payload.nonce!==nonce||!payload.exp)throw Error('Invalid sign-in.');
 await ctx.runMutation(internal.appleNative.consume,{nonce});
 const verifiedEmail=(payload.email_verified===true||payload.email_verified==='true')&&typeof payload.email==='string'?payload.email:undefined;
 const {user}=await createAccount(ctx,{provider:'apple-native',account:{id:payload.sub},profile:verifiedEmail?{email:verifiedEmail,emailVerificationTime:Date.now()}:{},shouldLinkViaEmail:false});
 return {userId:user._id};
}});
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const nativeGoogle=ConvexCredentials({id:'google-native',authorize:async(credentials,ctx)=>{
 const token=credentials.identityToken,nonce=credentials.nonce,audience=process.env.GOOGLE_WEB_CLIENT_ID;
 if(!audience||typeof token!=='string'||token.length>12000||typeof nonce!=='string'||nonce.length!==72)throw Error('Invalid sign-in.');
 const {payload}=await jwtVerify(token,googleKeys,{issuer:['https://accounts.google.com','accounts.google.com'],audience,algorithms:['RS256'],maxTokenAge:'10m'});
 if(!payload.sub||payload.nonce!==nonce||!payload.exp||payload.email_verified!==true)throw Error('Invalid sign-in.');
 await ctx.runMutation(internal.googleNative.consume,{nonce});
 const {user}=await createAccount(ctx,{provider:'google-native',account:{id:payload.sub},profile:typeof payload.email==='string'?{email:payload.email,emailVerificationTime:Date.now()}:{},shouldLinkViaEmail:false});
 return {userId:user._id};
}});
const demo=ConvexCredentials({id:'review-demo',authorize:async(credentials,ctx)=>{
 const username=typeof credentials.username==='string'?credentials.username.trim().toLowerCase():'';
 const password=credentials.password;
 if(!/^[a-z0-9-]{3,48}$/.test(username)||typeof password!=='string'||password.length<16||password.length>200)throw Error('Invalid demo credentials.');
 if(!await ctx.runMutation(internal.demoAccess.attempt,{key:await sha256(username)}))throw Error('Please wait 15 minutes before trying again.');
 const entries=JSON.parse(process.env.REVIEW_DEMO_CREDENTIALS||'[]') as {username:string;passwordHash:string}[];
 const entry=entries.find(item=>item.username===username);
 const candidate=await sha256(username+':'+password);
 if(!equalHash(candidate,entry?.passwordHash||'0'.repeat(64)))throw Error('Invalid demo credentials.');
 const {user}=await createAccount(ctx,{provider:'review-demo',account:{id:username},profile:{name:'InfuseKit demo'},shouldLinkViaEmail:false});
 return {userId:user._id};
}});
// Account-free installation session. It collects no personal information: the app
// requests it silently so private requests, limits and reports have an owner.
// Creation is rate limited and can be switched off with INSTALL_SESSIONS=off.
const install=ConvexCredentials({id:'install',authorize:async(_credentials,ctx)=>{
 if(process.env.INSTALL_SESSIONS==='off')throw Error('Sessions are unavailable.');
 await ctx.runMutation(internal.sessions.admit,{});
 const {user}=await createAccount(ctx,{provider:'install',account:{id:crypto.randomUUID()},profile:{isAnonymous:true},shouldLinkViaEmail:false});
 return {userId:user._id};
}});
// Long-lived sessions: an installation has no credentials to sign in with again.
const DAY=86400000;
export const {auth,signIn,signOut,store,isAuthenticated}=convexAuth({session:{totalDurationMs:5*365*DAY,inactiveDurationMs:365*DAY},providers:[nativeApple,nativeGoogle,demo,install,...(process.env.AUTH_GOOGLE_ID&&process.env.AUTH_GOOGLE_SECRET?[Google]:[]),...(process.env.AUTH_APPLE_ID&&process.env.AUTH_APPLE_SECRET?[Apple]:[]),...(process.env.ALLOW_GUEST_PILOT==='true'?[Anonymous]:[])]});
