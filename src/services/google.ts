import {registerPlugin} from '@capacitor/core';

interface GoogleIdentityPlugin {
 signIn(options:{clientId:string;nonce:string}):Promise<{identityToken:string}>;
 clearSession():Promise<void>;
}
const GoogleIdentity=registerPlugin<GoogleIdentityPlugin>('GoogleIdentity');
export async function googleIdentity(nonce:string){
 const clientId=import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID;
 if(!clientId)throw Error('Google sign-in is unavailable. Please try again later.');
 return GoogleIdentity.signIn({clientId,nonce});
}
export const clearGoogleSession=()=>GoogleIdentity.clearSession();
