import React from 'react';
import {PaywallBenefits} from './PaywallBenefits';
import {presets} from './presets';
import {picksFor} from './recipeMatching';
import {paywallHeading,weeklyEquivalent,savingsPercent,trialDuration} from './paywallCopy';

export type PaywallProduct={price:number;priceString:string;currencyCode:string};
export type PaywallViewProps={yearly?:PaywallProduct;weekly?:PaywallProduct;annual:boolean;annualTrial?:string|null;weeklyTrial?:string|null;busy?:boolean;loading?:boolean;error?:string;notice?:string;alreadyPro?:boolean;diet?:string[];onSelect:(annual:boolean)=>void;onPurchase:()=>void;onRestore:()=>void;onRetry:()=>void;onClose:()=>void};

// Four recipes that match the chosen ways of eating, topped up with others.
export function paywallPicks(diet:string[]=[]){
 const fit=picksFor(presets,diet,[],4);
 return [...fit,...presets.filter(p=>!fit.includes(p)&&p.tags.includes('Lower sugar'))].slice(0,4);
}

export function PaywallView({yearly,weekly,annual,annualTrial,weeklyTrial,busy=false,loading=false,error='',notice='',alreadyPro=false,diet,onSelect,onPurchase,onRestore,onRetry,onClose}:PaywallViewProps){
 const trialLength=annual?annualTrial:weeklyTrial;
 const selected=annual?yearly:weekly;
 const sameCurrency=!!yearly&&!!weekly&&yearly.currencyCode===weekly.currencyCode;
 const savings=sameCurrency?savingsPercent(yearly!.price,weekly!.price):0;
 const perWeek=yearly?weeklyEquivalent(yearly.price,yearly.currencyCode):null;
 const cta=trialLength?`Start my ${trialLength} free trial`:'Subscribe';
 const legal=<div className="legal-links"><button disabled={busy} onClick={onRestore}>Restore purchases</button><a href="https://infusekit.mastergrowbot.com/terms" target="_blank" rel="noreferrer">Terms</a><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy</a></div>;
 if(alreadyPro)return <div className="native-paywall"><button className="close" aria-label="Close" onClick={onClose}>×</button><span className="pro-mark">INFUSEKIT PRO</span><h1>You’re all set with InfuseKit Pro.</h1><PaywallBenefits/><p className="billing">Your subscription is active on this Apple Account. Change or cancel it any time in your Apple subscription settings.</p><a className="secondary-button paywall-manage" href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noreferrer">Manage subscription</a><button className="primary" onClick={onClose}>Back to my kitchen<span aria-hidden="true">→</span></button>{legal}</div>;
 return <div className="native-paywall"><button className="close" disabled={busy} aria-label="Close paywall" onClick={onClose}>×</button><span className="pro-mark">INFUSEKIT PRO</span><h1>{paywallHeading(diet)}</h1><div className="paywall-photos" role="img" aria-label="Illustrative photos of recipes in InfuseKit">{paywallPicks(diet).map(p=><span key={p.id} className={'preset-image tile-'+p.tile}/>)}</div><PaywallBenefits/>
  <p className="plan-caption">Same features with either plan.</p>
  <div className="plans" role="radiogroup" aria-label="Choose a subscription">{[true,false].map(year=>{const offer=year?annualTrial:weeklyTrial;const product=year?yearly:weekly;return <button key={String(year)} role="radio" aria-checked={annual===year} className={annual===year?'selected':''} onClick={()=>onSelect(year)} disabled={busy||!product}><span className="radio"/><div className="plan-details"><b>{year?'Yearly':'Weekly'}</b>{offer&&<span className="trial-label">{trialDuration(offer)} free</span>}<small className="full-price">{product?`${product.priceString} per ${year?'year':'week'}`:loading?'Loading App Store price…':'Price unavailable'}</small>{year&&product&&perWeek&&<small className="plan-note">About {perWeek}/week{savings>0&&<strong> · Save {savings}% vs weekly</strong>}</small>}</div></button>})}</div>
  {notice&&<div className="store-notice" role="status"><p>{notice}</p></div>}
  {error&&<div className="store-error" role="alert"><p>{error}</p><button className="secondary-button" onClick={onRetry} disabled={busy||loading}>Retry loading plans</button></div>}
  <button className="primary" disabled={busy||loading} onClick={selected?onPurchase:onRetry}>{busy?'Connecting to the App Store…':!selected?(loading?'Loading plans…':'Retry loading plans'):cta}<span aria-hidden="true">→</span></button>
  {selected&&trialLength&&<p className="due-today">No payment due today.</p>}
  {selected&&<p className="billing" aria-live="polite" aria-atomic="true">{trialLength?`${trialLength} free trial, then `:''}{selected.priceString} per {annual?'year':'week'}. Auto-renews through your Apple Account. Cancel in Apple settings at least 24 hours before the {trialLength?'trial or ':''}billing period ends.</p>}
  <button className="text-button paywall-skip" disabled={busy} onClick={onClose}>Back to sample</button>
  {legal}</div>;
}
