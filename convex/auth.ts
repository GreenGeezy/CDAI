import Google from '@auth/core/providers/google';
import Apple from '@auth/core/providers/apple';
import {convexAuth,createAccount} from '@convex-dev/auth/server';
import {Anonymous} from '@convex-dev/auth/providers/Anonymous';
import {ConvexCredentials} from '@convex-dev/auth/providers/ConvexCredentials';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {internal} from './_generated/api';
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
export const {auth,signIn,signOut,store,isAuthenticated}=convexAuth({providers:[nativeApple,...(process.env.AUTH_GOOGLE_ID&&process.env.AUTH_GOOGLE_SECRET?[Google]:[]),...(process.env.AUTH_APPLE_ID&&process.env.AUTH_APPLE_SECRET?[Apple]:[]),...(process.env.ALLOW_GUEST_PILOT==='true'?[Anonymous]:[])]});
