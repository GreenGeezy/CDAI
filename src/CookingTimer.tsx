import React,{useEffect,useState} from 'react';
export function CookingTimer({storageKey}:{storageKey:string}){
 const [minutes,M]=useState('10'),[end,E]=useState<number|null>(()=>{try{const value=Number(localStorage.getItem(storageKey));return value>0?value:null}catch{return null}}),[now,N]=useState(Date.now());
 useEffect(()=>{if(!end)return;const tick=setInterval(()=>N(Date.now()),1000);return()=>clearInterval(tick)},[end]);
 const setEnd=(value:number|null)=>{E(value);N(Date.now());try{if(value)localStorage.setItem(storageKey,String(value));else localStorage.removeItem(storageKey)}catch{}};
 const remaining=end?Math.max(0,Math.ceil((end-now)/1000)):0;
 return <details className="batch-notes"><summary>Cooking timer</summary>{end?<><output aria-live={remaining===0?'polite':'off'}>{remaining===0?'Timer finished':`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`}</output><button className="text-button" onClick={()=>setEnd(null)}>Reset timer</button></>:<><label className="field">Minutes<input type="number" min="1" max="480" value={minutes} onChange={e=>M(e.target.value)}/></label><button className="secondary-button" disabled={!Number.isFinite(Number(minutes))||Number(minutes)<1||Number(minutes)>480} onClick={()=>setEnd(Date.now()+Number(minutes)*60000)}>Start timer</button></>}</details>;
}
