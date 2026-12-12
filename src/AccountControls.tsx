import React,{useState} from 'react';
import {useAction,useMutation} from 'convex/react';
import {api} from '../convex/_generated/api';
import {supportEmail} from './config';
import {nativeIOS,appleIdentity} from './services/apple';
import {restorePurchases} from './services/purchases';
// Support, purchases and data controls. There is no sign-in: reports and data
// requests use the installation's silent session.
export function AccountControls({ensureSession,onRestored,onErased}:{ensureSession:()=>Promise<void>;onRestored:(active:boolean)=>void;onErased:()=>Promise<void>}){
 const remove=useAction(api.appleTokens.deleteAccount),beginApple=useAction(api.appleNative.begin),report=useMutation(api.batches.report);
 const [confirm,C]=useState(false),[busy,B]=useState(false),[text,T]=useState(''),[message,M]=useState('');
 const submit=async()=>{B(true);M('');try{await ensureSession();await report({message:text});T('');M('Report sent. Thank you.')}catch{M('Could not send. Check your connection, or email '+supportEmail+'.')}finally{B(false)}};
 const restore=async()=>{B(true);M('');try{const active=await restorePurchases();onRestored(active);M(active?'InfuseKit Pro restored.':'No active InfuseKit Pro subscription was found for this Apple Account.')}catch{M('Could not reach the App Store. Check your connection and try again.')}finally{B(false)}};
 const erase=async()=>{B(true);M('');
  try{
   let serverCleared=true;
   try{
    await ensureSession();
    const result=await remove({});
    // Only installations that signed in with Apple in an earlier build need this confirmation.
    if(result.requiresReauthentication){if(!nativeIOS())throw Error('Confirm in the iPhone or iPad app.');const {nonce}=await beginApple({});const credentials=await appleIdentity(nonce);await remove({...credentials,nonce});}
   }catch{serverCleared=false}
   if(!serverCleared){M('Could not reach InfuseKit to erase server records. Check your connection and try again, or email '+supportEmail+'.');return}
   await onErased();
  }finally{B(false)}};
 return <details className="feedback-panel"><summary>Support, purchases & data</summary>
  <a className="text-button" href={'mailto:'+supportEmail}>Contact support</a>
  {nativeIOS()&&<button className="text-button" disabled={busy} onClick={restore}>Restore purchases</button>}
  {nativeIOS()&&<a className="text-button" href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noreferrer">Manage subscription</a>}
  <div className="legal-links"><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy</a><a href="https://infusekit.mastergrowbot.com/terms" target="_blank" rel="noreferrer">Terms</a></div>
  {nativeIOS()&&<a className="secondary-button" target="_blank" rel="noreferrer" href="https://apps.apple.com/app/id6826289362?action=write-review">Write an App Store review</a>}
  <label className="field">Report a recipe or issue<textarea maxLength={2000} value={text} onChange={e=>T(e.target.value)}/></label>
  <button className="secondary-button" disabled={busy||!text.trim()} onClick={submit}>Send report</button>
  <button className="text-button" disabled={busy} onClick={()=>C(!confirm)}>Erase my InfuseKit data</button>
  {confirm&&<div className="notice"><p>Permanently erase your saved recipes, batches, preferences and usage records from this device and from InfuseKit’s servers? This cannot be undone. It does not cancel a subscription; manage that in your Apple settings. You can restore purchases afterwards.</p><button className="secondary-button" disabled={busy} onClick={erase}>Erase permanently</button><button className="text-button" disabled={busy} onClick={()=>C(false)}>Keep my data</button></div>}
  {message&&<p role="status">{message}</p>}</details>;
}
