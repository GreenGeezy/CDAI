import React,{useState} from 'react';
import {PaywallView} from '../PaywallView';
// Development only. Illustrative US offers only.
export default function PaywallCapture(){
 const [annual,A]=useState(new URLSearchParams(location.search).get('plan')!=='weekly');
 const eligible=new URLSearchParams(location.search).get('eligible')!=='false';
 const diet=(new URLSearchParams(location.search).get('diet')||'').split(',').filter(Boolean);
 return <div className="app capture-paywall"><main className="screen paywall"><PaywallView diet={diet} yearly={{price:49.99,priceString:'$49.99',currencyCode:'USD'}} weekly={{price:5.99,priceString:'$5.99',currencyCode:'USD'}} annual={annual} annualTrial={eligible?'7-day':null} weeklyTrial={eligible?'7-day':null} onSelect={A} onPurchase={()=>{}} onRestore={()=>{}} onRetry={()=>{}} onClose={()=>location.assign('/')}/></main></div>;
}
