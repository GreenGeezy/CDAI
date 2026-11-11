import {PaywallView} from './PaywallView';
import React,{useEffect,useState,useRef} from 'react';
import {Purchases} from '@revenuecat/purchases-capacitor';
import {ensurePurchases,restorePurchases,recordCustomerInfo,purchaseCancelled,purchasePending,ANNUAL_PRODUCT,WEEKLY_PRODUCT} from './services/purchases';
import {freeTrialLabel} from './paywallCopy';
type Offering=Awaited<ReturnType<typeof Purchases.getOfferings>>;
// Purchase and restore never require an InfuseKit account. sessionId is the
// installation's silent session, when it is already available; the Apple
// purchase sheet works without it.
export function NativePaywall({sessionId,alreadyPro=false,onClose,onUnlocked}:{sessionId?:string|null;alreadyPro?:boolean;onClose:()=>void;onUnlocked:(restored:boolean)=>void}){
 const transaction=useRef(false);
 const [offering,O]=useState<Offering|null>(null),[annual,A]=useState(true),[busy,B]=useState(false),[error,E]=useState(''),[notice,N]=useState(''),[trial,T]=useState(false),[loading,L]=useState(true),[attempt,Retry]=useState(0);
 const packages=(value:Offering|null)=>{
  const yearly=value?.current?.annual,weekly=value?.current?.weekly;
  return {yearly:yearly?.product.identifier===ANNUAL_PRODUCT?yearly:undefined,weekly:weekly?.product.identifier===WEEKLY_PRODUCT?weekly:undefined};
 };
 useEffect(()=>{if(transaction.current)return;let active=true;const timeout=setTimeout(()=>{if(active){L(false);E('The App Store is taking longer than expected. Check your connection and retry. You can still restore a purchase.')}},15000);
 (async()=>{try{L(true);O(null);T(false);E('');await ensurePurchases(sessionId||undefined);const value=await Purchases.getOfferings();if(!active)return;O(value);L(false);clearTimeout(timeout);const found=packages(value);if(!found.yearly||!found.weekly)E('Plans could not be loaded from the App Store. Please retry. You can still restore a purchase.');const product=found.yearly?.product;if(product){try{const eligibility=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:[product.identifier]});if(active)T(eligibility[product.identifier]?.status===2&&product.introPrice?.price===0)}catch{/* Regular price remains purchasable when eligibility is unknown. */}}}catch{if(active){L(false);E('Could not load App Store plans. Check your connection and retry. You can still restore a purchase.')}}finally{clearTimeout(timeout)}})();return()=>{active=false;clearTimeout(timeout)}},[attempt]);
 const current=packages(offering);
 const selected=annual?current.yearly:current.weekly;
 const yearly=current.yearly?.product,weekly=current.weekly?.product;
 const transact=async(restore=false)=>{if(transaction.current)return;transaction.current=true;B(true);E('');N('');
  try{
   if(restore){if(await restorePurchases())onUnlocked(true);else E('No active InfuseKit Pro subscription was found for this Apple Account.');return}
   if(!selected)throw Error('Plans unavailable');
   await ensurePurchases(sessionId||undefined);
   const before=await Purchases.getCustomerInfo();recordCustomerInfo(before.customerInfo);
   if(before.customerInfo.entitlements.active.pro){onUnlocked(true);return}
   // Re-read the offer immediately before charging so the sheet matches the screen.
   const fresh=packages(await Purchases.getOfferings());const latest=annual?fresh.yearly:fresh.weekly;
   if(!latest)throw Error('Plans unavailable');
   if(latest.product.priceString!==selected.product.priceString){O(await Purchases.getOfferings());N('The App Store price was updated. Review the plan before continuing.');return}
   if(annual&&trial){const check=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:[latest.product.identifier]});if(check[latest.product.identifier]?.status!==2){T(false);N('A free trial could not be confirmed for this Apple Account. Review the yearly price before continuing.');return}}
   const result=await Purchases.purchasePackage({aPackage:latest});recordCustomerInfo(result.customerInfo);
   if(result.customerInfo.entitlements.active.pro)onUnlocked(false);
   else N('Your purchase is being confirmed by Apple. InfuseKit Pro unlocks automatically once it completes. You do not need to buy again.');
  }catch(e){
   if(purchaseCancelled(e))return;
   if(purchasePending(e))N('Your purchase is waiting for approval. InfuseKit Pro unlocks automatically once Apple confirms it.');
   else E(restore?'Could not reach the App Store to restore. Check your connection and try again.':'Could not complete the App Store request. You have not been charged by InfuseKit. Please try again.');
  }finally{transaction.current=false;B(false)}};
 const trialLength=annual?freeTrialLabel(yearly?.introPrice,trial):null;
 return <PaywallView yearly={yearly} weekly={weekly} annual={annual} trialLength={trialLength} busy={busy} loading={loading} error={error} notice={notice} alreadyPro={alreadyPro} onSelect={value=>{if(!transaction.current){A(value);N('')}}} onPurchase={()=>transact()} onRestore={()=>transact(true)} onRetry={()=>Retry(n=>n+1)} onClose={onClose}/>;
}
