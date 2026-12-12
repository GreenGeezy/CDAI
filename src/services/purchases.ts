import {Purchases} from '@revenuecat/purchases-capacitor';
import {nativeIOS} from './apple';

import {activeUntil,type Info} from '../subscription';
export {ANNUAL_PRODUCT,WEEKLY_PRODUCT} from '../subscription';
const PRO_SEEN='infusekit-pro-seen';
const LAST_SYNC='infusekit-pro-last-sync';

type Listener=(active:boolean)=>void;
let configured=false;
let customer:string|undefined;
let pro=false;
let expiresAt=0;
let expiryTimer:ReturnType<typeof setTimeout>|undefined;
function checkExpiry(){
 clearTimeout(expiryTimer);
 if(!expiresAt)return;
 const left=expiresAt-Date.now();
 if(left>0){
  expiryTimer=setTimeout(checkExpiry,Math.min(left,60000));
  return;
 }
 publish(null);
 // Lock first, then ask for a new receipt. A network failure cannot
 // prolong an expired trial, even when the app was open overnight.
 refreshPurchases(true).catch(()=>{});
}
export function recheckOnResume(){
 if(expiresAt&&expiresAt<=Date.now())checkExpiry();
 else refreshPurchases(true).catch(()=>{});
}
let queue:Promise<void>=Promise.resolve();
const listeners=new Set<Listener>();

function publish(info:Info|null|undefined){
 expiresAt=activeUntil(info,Date.now());
 const next=expiresAt>0;
 checkExpiry();
 if(next){try{localStorage.setItem(PRO_SEEN,'yes')}catch{/* storage is optional */}}
 if(next===pro)return;
 pro=next;for(const listener of listeners)listener(pro);
}
function apiKey(){
 const key=(import.meta as any).env?.VITE_REVENUECAT_IOS_KEY||'appl_OWDWGQkAzgyyEmjtcZiRRdTSUUA';
 if(typeof key!=='string'||!key.startsWith('appl_'))throw Error('Store configuration is unavailable.');
 return key;
}
function serial(work:()=>Promise<void>){const task=queue.catch(()=>{}).then(work);queue=task;return task}

export const storeAvailable=()=>nativeIOS();
export const isPro=()=>pro&&expiresAt>Date.now();
export function onProChange(listener:Listener){listeners.add(listener);return()=>{listeners.delete(listener)}}

// Configures the store once per process. No InfuseKit sign-in is involved: the
// optional id is the installation's silent session id, used only so the server
// can verify the subscription. Purchases and restore work without it.
export function ensurePurchases(sessionId?:string){
 return serial(async()=>{
  if(!nativeIOS())throw Error('Purchases are available in the iPhone and iPad app.');
  if(!configured){
   await Purchases.configure({apiKey:apiKey(),...(sessionId?{appUserID:sessionId}:{})});
   configured=true;customer=sessionId;
   try{await Purchases.addCustomerInfoUpdateListener(info=>publish(info as Info))}catch{/* refresh on resume still applies */}
   try{publish((await Purchases.getCustomerInfo()).customerInfo as Info)}catch{/* offline: the SDK cache applies later */}
   return;
  }
  if(sessionId&&customer!==sessionId){
   const had=pro;
   const result=await Purchases.logIn({appUserID:sessionId});customer=sessionId;
   publish(result.customerInfo as Info);
   // Keep a purchase made before the session existed attached to this installation.
   if(had&&!pro){try{await Purchases.syncPurchases();publish((await Purchases.getCustomerInfo()).customerInfo as Info)}catch{/* Restore remains available */}}
  }
 });
}

// Refreshes entitlement state on launch and resume. If this installation held
// Pro before and the store receipt may have moved to another of the person's
// devices, re-associate it quietly (never shows a sign-in prompt).
export function refreshPurchases(force=false){
 return serial(async()=>{
  if(!configured)return;
  if(force){try{await Purchases.invalidateCustomerInfoCache()}catch{/* Still read the latest available receipt. */}}
  publish((await Purchases.getCustomerInfo()).customerInfo as Info);
  if(pro)return;
  let seen=false,last=0;
  try{seen=localStorage.getItem(PRO_SEEN)==='yes';last=Number(localStorage.getItem(LAST_SYNC)||0)}catch{/* storage is optional */}
  if(!seen||Date.now()-last<6*3600000)return;
  try{localStorage.setItem(LAST_SYNC,String(Date.now()))}catch{/* storage is optional */}
  await Purchases.syncPurchases();
  publish((await Purchases.getCustomerInfo()).customerInfo as Info);
 });
}

export async function restorePurchases(){
 await ensurePurchases();
 const result=await Purchases.restorePurchases();
 publish(result.customerInfo as Info);
 return isPro();
}
export function recordCustomerInfo(info:unknown){publish(info as Info)}
export function purchaseCancelled(error:unknown){
 const value=error as {userCancelled?:boolean;code?:string|number};
 return value?.userCancelled===true||String(value?.code)==='1'||/cancel|1001/i.test(String(error));
}
export function purchasePending(error:unknown){
 const value=error as {code?:string|number;message?:string};
 return String(value?.code)==='20'||/pending/i.test(String(value?.message||''));
}

// Let RevenueCat warm its own product cache without requesting eligibility,
// starting checkout or blocking the sample. The paywall still checks live terms.
let warmed=false;
export function warmOfferings(){
 if(warmed||!storeAvailable())return;
 warmed=true;
 ensurePurchases().then(()=>Purchases.getOfferings()).catch(()=>{warmed=false});
}
