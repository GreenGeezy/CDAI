import React,{useEffect,useState} from 'react';
export function CookingTimer({storageKey,minutes:suggested=null}:{storageKey:string;minutes?:number|null}){
 const [minutes,M]=useState(String(suggested??10)),[end,E]=useState<number|null>(()=>{try{const value=Number(localStorage.getItem(storageKey));return value>0?value:null}catch{return null}}),[now,N]=useState(Date.now());
 useEffect(()=>{if(!end)return;const tick=setInterval(()=>N(Date.now()),1000);return()=>clearInterval(tick)},[end]);
 const setEnd=(value:number|null)=>{E(value);N(Date.now());try{if(value)localStorage.setItem(storageKey,String(value));else localStorage.removeItem(storageKey)}catch{}};
 const remaining=end?Math.max(0,Math.ceil((end-now)/1000)):0;
 const clock=(remaining>=3600?Math.floor(remaining/3600)+':'+String(Math.floor(remaining%3600/60)).padStart(2,'0'):String(Math.floor(remaining/60)))+':'+String(remaining%60).padStart(2,'0');
 if(end)return <div className={'timer-running'+(remaining===0?' finished':'')}><output aria-live={remaining===0?'polite':'off'}>{remaining===0?'Time’s up. Check your food.':clock}</output><button onClick={()=>setEnd(null)}>{remaining===0?'Done':'Cancel'}</button></div>;
 const valid=Number.isFinite(Number(minutes))&&Number(minutes)>=1&&Number(minutes)<=480;
 const length=(value:number)=>value%60===0?value/60+'-hour':value+'-minute';
 return <>{suggested!==null&&<button className="secondary-button timer-start" onClick={()=>setEnd(Date.now()+suggested*60000)}>Start {length(suggested)} timer</button>}
  <details className="batch-notes"><summary>{suggested===null?'Set a timer':'Set a different time'}</summary><label className="field">Minutes<input type="number" inputMode="numeric" min="1" max="480" value={minutes} onChange={e=>M(e.target.value)}/></label><button className="secondary-button" disabled={!valid} onClick={()=>setEnd(Date.now()+Number(minutes)*60000)}>Start timer</button></details></>;
}
