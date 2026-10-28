import {Capacitor} from '@capacitor/core';

export const nativeAndroid=()=>Capacitor.getPlatform()==='android';
export const nativeStore=()=>['ios','android'].includes(Capacitor.getPlatform());
export const storeName=()=>nativeAndroid()?'Google Play':'App Store';
export const subscriptionUrl=()=>nativeAndroid()
 ?'https://play.google.com/store/account/subscriptions?package=com.agcomsolutions.infusekit'
 :'https://apps.apple.com/account/subscriptions';
export function manageSubscription(){window.open(subscriptionUrl(),'_system','noopener,noreferrer')}
