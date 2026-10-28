import {PaywallView} from './PaywallView';
import React,{useEffect,useState,useRef} from 'react';
import {Purchases} from '@revenuecat/purchases-capacitor';
import {identifyPurchases} from './services/purchases';
import {nativeAndroid,storeName,manageSubscription} from './services/platform';
import {freeTrialLabel} from './paywallCopy';
import {androidOption,androidPresentation,androidTrial,sameAndroidOffer} from './androidOffers';
import {funnel} from './starterRecipe';

type Offering=Awaited<ReturnType<typeof Purchases.getOfferings>>;
export function NativePaywall({userId,onClose,onPurchased,onAuthenticate,hasPreferences=false}:{hasPreferences?:boolean;userId:string|null|undefined;onClose:()=>void;onPurchased:()=>Promise<void>;onAuthenticate:()=>Promise<string>}){
 const transaction=useRef(false);
 const [offering,O]=useState<Offering|null>(null),[annual,A]=useState(true),[busy,B]=useState(false),[error,E]=useState(''),[trial,T]=useState(false),[loading,L]=useState(true),[attempt,Retry]=useState(0),[active,Active]=useState(false);
 useEffect(()=>{
  if(transaction.current)return;
  let live=true;const timeout=setTimeout(()=>{if(live){L(false);E(`${storeName()} is taking longer than expected. Check your connection and retry.`)}},15000);
  (async()=>{
   try{
    L(true);O(null);T(false);E('');await identifyPurchases(userId||undefined);
    const value=await Purchases.getOfferings();if(!live)return;O(value);
    if(!value.current?.annual||!value.current?.weekly)throw Error('Missing plans');
    if(nativeAndroid()&&(!androidOption(value.current.annual.product,true)||!androidOption(value.current.weekly.product,false)))throw Error('Missing base plans');
    const info=await Purchases.getCustomerInfo();if(live)Active(!!info.customerInfo.entitlements.active.pro);
    const product=value.current.annual.product;
    if(!nativeAndroid())try{const result=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:[product.identifier]});if(live)T(result[product.identifier]?.status===2&&product.introPrice?.price===0)}catch{/* Paid terms are shown when eligibility is unknown. */}
   }catch{if(live)E(`Could not load ${storeName()} plans. Check your connection and retry.`)}
   finally{clearTimeout(timeout);if(live)L(false)}
  })();return()=>{live=false;clearTimeout(timeout)};
 },[userId,attempt]);
 const selected=annual?offering?.current?.annual:offering?.current?.weekly;
 const yearlyProduct=offering?.current?.annual?.product,weeklyProduct=offering?.current?.weekly?.product;
 const option=androidOption(selected?.product,annual);
 const yearly=nativeAndroid()?androidPresentation(androidOption(yearlyProduct,true))||undefined:yearlyProduct;
 const weekly=nativeAndroid()?androidPresentation(androidOption(weeklyProduct,false))||undefined:weeklyProduct;
 const trialLength=annual?(nativeAndroid()?androidTrial(option):freeTrialLabel(yearlyProduct?.introPrice,trial)):null;
 const transact=async(restore=false)=>{
  if(transaction.current)return;transaction.current=true;B(true);E('');
  try{
   const identity=userId||await onAuthenticate();await identifyPurchases(identity);
   const current=await Purchases.getCustomerInfo();
   if(current.customerInfo.entitlements.active.pro){
    await onPurchased();Active(true);
    if(restore){onClose()}else E('Pro is already active. Manage your plan in your store settings.');
    return;
   }
   if(!restore&&!selected)throw Error('Plans unavailable');
   let freshOption=option;
   if(!restore&&nativeAndroid()){
    const fresh=await Purchases.getOfferings();freshOption=androidOption((annual?fresh.current?.annual:fresh.current?.weekly)?.product,annual);
    if(!sameAndroidOffer(option,freshOption)){O(fresh);E('Your available offer has changed. Review the updated terms before continuing.');return}
   }else if(!restore&&annual&&trial&&selected){
    const check=await Purchases.checkTrialOrIntroductoryPriceEligibility({productIdentifiers:[selected.product.identifier]});
    if(check[selected.product.identifier]?.status!==2){T(false);E('A free trial could not be confirmed. Review the yearly price before continuing.');return}
   }
   funnel(restore?'restore_started':'purchase_started');
   const result=restore?await Purchases.restorePurchases():nativeAndroid()?await Purchases.purchaseSubscriptionOption({subscriptionOption:freshOption!}):await Purchases.purchasePackage({aPackage:selected!});
   if(result.customerInfo.entitlements.active.pro){
    Active(true);try{await onPurchased();funnel(restore?'restore_completed':'purchase_completed');onClose()}catch{E('Your subscription is active. Cloud access is syncing. Use Restore purchases to retry; do not purchase again.')}
   }else E(restore?'No active subscription was found.':'Your purchase is pending confirmation. Pro will unlock once payment is confirmed.');
  }catch(e){
   const value=e as {userCancelled?:boolean;code?:string};
   if(!value.userCancelled&&value.code!=='1'&&!/cancel|1001/i.test(String(e)))E('Could not complete the store request. Please try again.');
  }finally{transaction.current=false;B(false)}
 };
 return <PaywallView yearly={yearly} weekly={weekly} annual={annual} trialLength={trialLength} busy={busy} loading={loading} error={error} hasPreferences={hasPreferences} store={storeName()} active={active} onManage={manageSubscription} onSelect={A} onPurchase={()=>transact()} onRestore={()=>transact(true)} onRetry={()=>Retry(n=>n+1)} onClose={onClose}/>;
}
