import {SignInWithApple} from '@capacitor-community/apple-sign-in';
import {Capacitor} from '@capacitor/core';
export const nativeIOS=()=>Capacitor.getPlatform()==='ios';
export async function appleIdentity(nonce:string){
 const {response}=await SignInWithApple.authorize({clientId:'com.agcomsolutions.infusekit',redirectURI:'https://infusekit.mastergrowbot.com',scopes:'email',nonce});
 if(!response.identityToken)throw Error('Apple did not return a sign-in token.');
 return {identityToken:response.identityToken,authorizationCode:response.authorizationCode};
}
