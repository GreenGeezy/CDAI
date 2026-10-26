import React,{useState} from 'react';
import {PaywallView} from '../PaywallView';
// Development only. Values verified against App Store Connect on October 26, 2026.
export default function PaywallCapture(){
 const [annual,A]=useState(new URLSearchParams(location.search).get('plan')!=='weekly');
 const eligible=new URLSearchParams(location.search).get('eligible')!=='false';
 return <div className="app capture-paywall"><main className="screen paywall"><PaywallView yearly={{price:49.99,priceString:'$49.99',currencyCode:'USD'}} weekly={{price:5.99,priceString:'$5.99',currencyCode:'USD'}} annual={annual} trialLength={annual&&eligible?'3-day':null} onSelect={A} onPurchase={()=>{}} onRestore={()=>{}} onRetry={()=>{}} onClose={()=>location.assign('/')}/></main></div>;
}
