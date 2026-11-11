import React from 'react';
import {PaywallBenefits} from './PaywallBenefits';
import {paywallHeading,weeklyEquivalent,savingsPercent,trialDuration} from './paywallCopy';

export type PaywallProduct={price:number;priceString:string;currencyCode:string};
export type PaywallViewProps={yearly?:PaywallProduct;weekly?:PaywallProduct;annual:boolean;trialLength:string|null;busy?:boolean;loading?:boolean;error?:string;notice?:string;alreadyPro?:boolean;hasPreferences?:boolean;onSelect:(annual:boolean)=>void;onPurchase:()=>void;onRestore:()=>void;onRetry:()=>void;onClose:()=>void};

export function PaywallView({yearly,weekly,annual,trialLength,busy=false,loading=false,error='',notice='',alreadyPro=false,onSelect,onPurchase,onRestore,onRetry,onClose}:PaywallViewProps){
 const selected=annual?yearly:weekly;
 const sameCurrency=!!yearly&&!!weekly&&yearly.currencyCode===weekly.currencyCode;
 const savings=sameCurrency?savingsPercent(yearly!.price,weekly!.price):0;
 const perWeek=yearly?weeklyEquivalent(yearly.price,yearly.currencyCode):null;
 const cta=trialLength?`Try free for ${trialDuration(trialLength)}`:'Continue';
 const legal=<div className="legal-links"><button disabled={busy} onClick={onRestore}>Restore purchases</button><a href="https://infusekit.mastergrowbot.com/terms" target="_blank" rel="noreferrer">Terms</a><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy</a></div>;
 if(alreadyPro)return <div className="native-paywall"><button className="close" aria-label="Close" onClick={onClose}>×</button><span className="pro-mark">INFUSEKIT PRO</span><h1>You’re all set with InfuseKit Pro.</h1><PaywallBenefits/><p className="billing">Your subscription is active on this Apple Account. Change or cancel it any time in your Apple subscription settings.</p><a className="secondary-button paywall-manage" href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noreferrer">Manage subscription</a><button className="primary" onClick={onClose}>Back to my kitchen<span aria-hidden="true">→</span></button>{legal}</div>;
 return <div className="native-paywall"><button className="close" aria-label="Close paywall" onClick={onClose}>×</button><span className="pro-mark">INFUSEKIT PRO</span><h1>{paywallHeading()}</h1><PaywallBenefits/>
  <div className="plans" role="radiogroup" aria-label="Choose a subscription">{[true,false].map(year=>{const product=year?yearly:weekly;return <button key={String(year)} role="radio" aria-checked={annual===year} className={annual===year?'selected':''} onClick={()=>onSelect(year)} disabled={busy}><span className="radio"/><div><b>{year?'Yearly':'Weekly'} {year&&savings>0&&<span className="badge">SAVE {savings}%</span>}</b><small>{product?`${product.priceString} per ${year?'year':'week'}`:loading?'Loading App Store price…':'Price unavailable'}</small>{year&&product&&perWeek&&<small className="plan-note">About {perWeek} a week, billed yearly</small>}{year&&trialLength&&<small className="trial-label">Includes a {trialLength} free trial</small>}</div></button>})}</div>
  <button className="primary" disabled={busy||loading} onClick={selected?onPurchase:onRetry}>{busy?'Connecting to the App Store…':!selected?(loading?'Loading plans…':'Retry loading plans'):cta}<span aria-hidden="true">→</span></button>
  <p className="paywall-assurance">No account needed · Cancel anytime in Apple settings</p>
  {trialLength&&selected&&<ol className="trial-timeline" aria-label="How the free trial works"><li><b>Today</b><span>Full Pro access. Nothing is charged.</span></li><li><b>After {trialDuration(trialLength)}</b><span>{selected.priceString} per year begins unless you cancel at least 24 hours before the trial ends.</span></li></ol>}
  {selected&&<p className="billing">{trialLength?`${trialLength} free trial, then `:''}{selected.priceString} per {annual?'year':'week'}. Payment is charged to your Apple Account. The subscription renews automatically unless canceled at least 24 hours before the current period ends. Manage or cancel in your Apple subscription settings.</p>}
  {notice&&<div className="store-notice" role="status"><p>{notice}</p></div>}
  {error&&<div className="store-error" role="alert"><p>{error}</p><button className="secondary-button" onClick={onRetry} disabled={busy||loading}>Retry loading plans</button></div>}
  <button className="text-button paywall-skip" disabled={busy} onClick={onClose}>Not now, continue with the free kitchen</button>
  {legal}</div>;
}
