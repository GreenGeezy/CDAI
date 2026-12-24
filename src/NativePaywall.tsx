import {funnel} from './starterRecipe';
import {PaywallView} from './PaywallView';
import React,{useEffect,useState,useRef} from 'react';
import {Purchases} from '@revenuecat/purchases-capacitor';
import {isPro,ensurePurchases,restorePurchases,recordCustomerInfo,purchaseCancelled,purchasePending,ANNUAL_PRODUCT,WEEKLY_PRODUCT} from './services/purchases';
import {freeTrialLabel,offerChanged} from './paywallCopy';
type Offering=Awaited<ReturnType<typeof Purchases.getOfferings>>;
// Purchase and restore never require an InfuseKit account. sessionId is the
// installation's silent session, when it is already available; the Apple
// purchase sheet works without it.
export function NativePaywall({sessionId,alreadyPro=false,diet,onClose,onUnlocked}:{sessionId?:string|null;alreadyPro?:boolean;diet?:string[];onClose:()=>void;onUnlocked:(restored:boolean)=>void}){
 const transaction=useRef(false);
 const [offering,O]=useState<Offering|null>(null),[annual,A]=useState(true),[busy,B]=useState(false),[error,E]=useState(''),[notice,N]=useState(''),[trials,T]=useState<Record<string,string|null>>({}),[loading,L]=useState(true),[attempt,Retry]=useState(0);
 const packages=(value:Offering|null)=>{
  const yearly=value?.current?.annual,weekly=value?.current?.weekly;
  // The store decides the free period. Hide a product only when its free
  // period cannot be described accurately.
  const readable=(intro:Parameters<typeof freeTrialLabel>[0])=>
   !intro||intro.price!==0||freeTrialLabel(intro,true)!==null;
  return {
   yearly:yearly?.product.identifier===ANNUAL_PRODUCT&&readable(yearly.product.introPrice)?yearly:undefined,
   weekly:weekly?.product.identifier===WEEKLY_PRODUCT&&readable(weekly.product.introPrice)?weekly:undefined
  };
 };
 useEffect(()=>{
  let active=true;
  L(true);O(null);T({});E('');N('');
  const timeout=setTimeout(()=>{
   if(!active)return;
   active=false;L(false);E('The App Store is taking longer than expected. Retry or restore a purchase.');
  },15000);
  (async()=>{
   try{
    await ensurePurchases(sessionId||undefined);
    const value=await Purchases.getOfferings();
    if(!active)return;
    const found=packages(value);
    const products=[found.yearly?.product,found.weekly?.product].filter(p=>!!p);
    const labels:Record<string,string|null>={};
    if(products.some(p=>p.introPrice?.price===0)){
     try{
      const eligibility=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:products.map(p=>p.identifier)});
      for(const p of products)labels[p.identifier]=freeTrialLabel(p.introPrice,eligibility[p.identifier]?.status===2);
     }catch{/* Never advertise an unconfirmed offer. */}
    }
    if(!active)return;
    O(value);T(labels);
    if(!found.yearly||!found.weekly){
     A(!!found.yearly);
     E('Some plans are unavailable. Retry to refresh App Store prices.');
    }
    funnel(products.length?'plans_loaded':'plans_missing');
   }catch{if(active)E('Could not load App Store plans. Check your connection and retry. You can still restore a purchase.')}
   finally{clearTimeout(timeout);if(active)L(false)}
  })();
  return()=>{active=false;clearTimeout(timeout)};
 },[attempt]);
 const current=packages(offering);
 const selected=annual?current.yearly:current.weekly;
 const yearly=current.yearly?.product,weekly=current.weekly?.product;
 const trialLength=selected?trials[selected.product.identifier]??null:null;
 const transact=async(restore=false)=>{if(transaction.current)return;transaction.current=true;B(true);E('');N('');
  try{
   if(restore){if(await restorePurchases())onUnlocked(true);else E('No active InfuseKit Pro subscription was found for this Apple Account.');return}
   if(!selected)throw Error('Plans unavailable');
   await ensurePurchases(sessionId||undefined);
   const before=await Purchases.getCustomerInfo();recordCustomerInfo(before.customerInfo);
   if(isPro()){onUnlocked(true);return}
   // Re-read the offer immediately before charging so the sheet matches the screen.
   const fresh=packages(await Purchases.getOfferings());
   const latest=annual?fresh.yearly:fresh.weekly;
   if(!latest){Retry(n=>n+1);return}
   const product=latest.product;
   let confirmed:string|null=null;
   if(product.introPrice?.price===0){
    try{
     const check=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:[product.identifier]});
     confirmed=freeTrialLabel(product.introPrice,check[product.identifier]?.status===2);
    }catch{/* Require another tap if the advertised trial cannot be verified. */}
   }
   if(offerChanged(selected.product,product,trialLength,confirmed)){
    const next=annual?{yearly:latest}:{weekly:latest};
    O(old=>old?.current?{...old,current:{...old.current,...next}}:old);
    T(old=>({...old,[product.identifier]:confirmed}));
    N('The price or trial changed. Check the updated terms before continuing.');
    return;
   }
   funnel(annual?'annual_checkout':'weekly_checkout');
   const result=await Purchases.purchasePackage({aPackage:latest});recordCustomerInfo(result.customerInfo);
   if(isPro())onUnlocked(false);
   else N('Your purchase is being confirmed by Apple. InfuseKit Pro unlocks automatically once it completes. You do not need to buy again.');
  }catch(e){
   if(purchaseCancelled(e)){funnel('checkout_cancelled');return}
   if(purchasePending(e))N('Your purchase is waiting for approval. InfuseKit Pro unlocks automatically once Apple confirms it.');
   else E(restore?'Could not reach the App Store to restore. Check your connection and try again.':'Could not complete the App Store request. Check your subscriptions or restore before retrying.');
  }finally{transaction.current=false;B(false)}};

 return <PaywallView diet={diet} yearly={yearly} weekly={weekly} annual={annual} annualTrial={trials[ANNUAL_PRODUCT]} weeklyTrial={trials[WEEKLY_PRODUCT]} busy={busy} loading={loading} error={error} notice={notice} alreadyPro={alreadyPro} onSelect={value=>{if(!transaction.current){A(value);N('')}}} onPurchase={()=>transact()} onRestore={()=>transact(true)} onRetry={()=>Retry(n=>n+1)} onClose={()=>{if(!transaction.current)onClose()}}/>;
}
