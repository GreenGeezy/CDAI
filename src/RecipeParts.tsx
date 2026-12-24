import React,{useEffect,useState} from 'react';
import {calorieEstimate} from './calories';
import {timeLabel} from './recipeMatching';

export function RecipeFacts({minutes,servings,ingredients,tags=[],preparation}:{minutes?:number;servings?:number;ingredients:string[];tags?:string[];preparation?:boolean}){
 const calories=!preparation&&servings?calorieEstimate(ingredients,servings):null;
 const time=minutes?timeLabel(minutes):null;
 const shown=tags.filter(t=>!['Preparation','Low carb','One bowl'].includes(t)).slice(0,4);
 return <>
  {shown.length>0&&<ul className="match-tags" aria-label="Good to know">{shown.map(t=><li key={t}>{t}</li>)}</ul>}
  {(time||!preparation)&&<div className="recipe-facts">
   {time&&<span><b>{time}</b>total time</span>}
   {!preparation&&servings&&<span><b>{servings}</b>servings</span>}
   {calories!==null&&<span><b>{calories}</b>kcal each, est.</span>}
  </div>}
 </>;
}

export function Checklist({items,onSend}:{items:string[];onSend?:(items:string[])=>void}){
 const [ready,setReady]=useState<string[]>([]);
 const missing=items.filter(x=>!ready.includes(x));
 return <><ul className="ingredient-list">{items.map(item=>{
  const done=ready.includes(item);
  return <li key={item}><label className={done?'ingredient-ready':''}>
   <input type="checkbox" checked={done} onChange={()=>setReady(done?ready.filter(x=>x!==item):[...ready,item])}/><span>{item}</span>
  </label></li>;
 })}</ul>{onSend&&missing.length>0&&<button className="text-button list-send" onClick={()=>onSend(missing)}>{ready.length?'Send what I still need':'Send as a shopping list'}</button>}</>;
}

// Keeps ranges such as 12–15 on one line.
export const keepRanges=(text:string)=>text.replace(/(\d)([–-])(\d)/g,'$1\u2060$2\u2060$3');

export function CookProgress({step,total}:{step:number;total:number}){
 return <>
  <div className="cook-progress" role="progressbar" aria-label="Cooking progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step+1}>{Array.from({length:total},(_,i)=><span key={i} className={i<=step?'done':''}/>)}</div>
  <p className="cook-count">Step {step+1} of {total}</p>
 </>;
}

// First time named in a step, in minutes. The lower end of a range, so food is
// checked early.
export function stepMinutes(text:string):number|null{
 const match=text.match(/(\d+)(?:\s*[–-]\s*\d+)?\s*(minute|min|hour|hr)/i);
 if(!match)return null;
 const minutes=Number(match[1])*(/^h/i.test(match[2])?60:1);
 return minutes>=1&&minutes<=480?minutes:null;
}

// Keeps the screen awake while cooking, where the system allows it.
export function useScreenAwake(active:boolean){
 useEffect(()=>{
  if(!active)return;
  let lock:{release:()=>Promise<void>}|null=null,ended=false;
  const request=async()=>{
   if(document.visibilityState!=='visible')return;
   try{
    const next=await (navigator as any).wakeLock?.request('screen');
    if(ended)next?.release().catch(()=>{});else lock=next||null;
   }catch{/* Not available on this device. */}
  };
  request();
  document.addEventListener('visibilitychange',request);
  return()=>{ended=true;document.removeEventListener('visibilitychange',request);lock?.release().catch(()=>{})};
 },[active]);
}

const paths:Record<string,React.ReactNode>={
 home:<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>,
 recipes:<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>,
 calculator:<path d="M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>,
 kitchen:<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>
};
export function TabIcon({kind}:{kind:string}){
 return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}
