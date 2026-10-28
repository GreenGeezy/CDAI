import React,{useState} from 'react';
import {useMutation} from 'convex/react';
import {api} from '../convex/_generated/api';

export function RecipeReport({recipe,signedIn,onSignIn}:{recipe:{title:string;ingredients:string[];steps:string[]};signedIn:boolean;onSignIn:()=>void}){
 const report=useMutation(api.batches.report);
 const [text,T]=useState(''),[busy,B]=useState(false),[message,M]=useState('');
 const submit=async()=>{B(true);M('');try{await report({message:text,recipeTitle:recipe.title,recipeSnapshot:JSON.stringify(recipe)});T('');M('Report sent. Thank you for helping us review this recipe.')}catch{M('Could not send. Please retry.')}finally{B(false)}};
 return <details className="feedback-panel"><summary>Report this recipe</summary><p>Tell us about unsafe, offensive or incorrect content.</p>{signedIn?<><label className="field">What should we review?<textarea value={text} maxLength={2000} onChange={e=>T(e.target.value)}/></label><button className="secondary-button" disabled={busy||!text.trim()} onClick={submit}>Send recipe report</button></>:<button className="secondary-button" onClick={onSignIn}>Sign in to send a report</button>}{message&&<p role="status">{message}</p>}</details>;
}
