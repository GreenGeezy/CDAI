import React,{useState} from 'react';
import {useMutation} from 'convex/react';
import {api} from '../convex/_generated/api';
import {supportEmail} from './config';
import {nativeIOS} from './services/apple';
export function AccountControls({signedIn,onSignIn,onSignOut,onDeleted}:{signedIn:boolean;onSignIn:()=>void;onSignOut:()=>Promise<void>;onDeleted:()=>Promise<void>}){
 const remove=useMutation(api.account.requestDeletion),report=useMutation(api.batches.report);
 const [confirm,C]=useState(false),[busy,B]=useState(false),[text,T]=useState(''),[message,M]=useState('');
 const submit=async()=>{B(true);M('');try{await report({message:text});T('');M('Report sent.')}catch{M('Could not send. Please try again.')}finally{B(false)}};
 const erase=async()=>{B(true);M('');try{await remove({});await onDeleted()}catch{M('Could not delete. Please contact support.')}finally{B(false)}};
 return <details className="feedback-panel"><summary>Account & support</summary><a className="text-button" href={'mailto:'+supportEmail}>Contact support</a>{nativeIOS()&&<a className="text-button" href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noreferrer">Manage subscription</a>}<div className="legal-links"><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy</a><a href="https://infusekit.mastergrowbot.com/terms" target="_blank" rel="noreferrer">Terms</a></div>{signedIn?<><label className="field">Report a recipe or issue<textarea maxLength={2000} value={text} onChange={e=>T(e.target.value)}/></label><button className="secondary-button" disabled={busy||!text.trim()} onClick={submit}>Send report</button><button className="text-button" disabled={busy} onClick={onSignOut}>Sign out</button><button className="text-button" disabled={busy} onClick={()=>C(!confirm)}>Delete account</button>{confirm&&<div className="notice"><p>Delete your account and saved cloud data permanently? This does not cancel your store subscription.</p><button className="secondary-button" disabled={busy} onClick={erase}>Delete permanently</button><button className="text-button" disabled={busy} onClick={()=>C(false)}>Keep account</button></div>}</>:<button className="secondary-button" onClick={onSignIn}>Sign in</button>}{message&&<p role="status">{message}</p>}</details>;
}
