import React,{useEffect,useRef,useState} from 'react';
import {drawCard} from './shareImage';
import {share} from './services/share';
import type {Card} from './shareContent';
import {funnel} from './starterRecipe';

// Shows the exact picture before anything leaves the device.
export function ShareSheet({card,onClose,onMessage,onLabel}:{card:Card;onLabel:()=>void;onClose:()=>void;onMessage:(text:string)=>void}){
 const [image,setImage]=useState<string|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 const dialog=useRef<HTMLDivElement>(null);
 useEffect(()=>{let live=true;const before=document.activeElement as HTMLElement|null;dialog.current?.focus();
  drawCard(card).then(result=>{if(live){setImage(result);setReady(true)}});
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};
  document.addEventListener('keydown',key);const scroll=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{live=false;document.removeEventListener('keydown',key);document.body.style.overflow=scroll;before?.focus?.({preventScroll:true})}},[]);
 const label=card.kind==='label';
 const send=async()=>{if(busy)return;setBusy(true);
  const result=await share({title:card.title,text:card.text,from:card.kind,alone:label,image,name:card.name});setBusy(false);
  if(result==='cancelled')return;
  if(result==='shared')funnel(label?'label_shared':'recipe_shared');
  onClose();onMessage(result==='shared'?(label?'Your label is ready.':'Recipe sent.'):result==='copied'?'Copied. Paste it anywhere.':'Sharing isn’t available right now. Please try again.');
  if(label&&result==='shared')onLabel()};
 return <div className="share-backdrop" onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="share-sheet" role="dialog" aria-modal="true" aria-label={label?'Batch label':'Recipe card'} tabIndex={-1} ref={dialog}>
  <div className="share-head"><h2>{label?'Your batch label':'Your recipe card'}</h2><button className="close" aria-label="Close" onClick={onClose}>×</button></div>
  {image?<img src={image} alt={label?card.title+' label: '+card.numbers.map(n=>n.join(' ')).join(', '):card.title+' recipe card'}/>:<div className="share-wait" role="status">{ready?'Your message is ready to send.':'Making your card…'}</div>}
  <button className="primary" disabled={!ready||busy} onClick={send}>{busy?'Opening…':label?'Save, print or send':'Send this recipe'}<span aria-hidden="true">→</span></button>
 </div></div>;
}
export function ShareIcon(){return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M7 11H5v9.5h14V11h-2"/></svg>}
