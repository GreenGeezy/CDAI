import React,{useState,useEffect,useRef} from 'react';
import {calculateBatch,type BatchInput} from './batchCalculation';
import type {Card} from './shareContent';

type Entry={id:string;recipe:{title:string;tile?:number;preparation?:boolean};batch:BatchInput|null;savedAt?:number;memo?:string};
function date(row:Entry){
 return row.savedAt?new Date(row.savedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'Saved recipe';
}
function Facts({row}:{row:Entry}){
 if(!row.batch||row.recipe.preparation)return null;
 try{
  const estimate=calculateBatch(row.batch);
  const amount=(value?:number)=>value===undefined?'Unknown':value>0&&value<0.01?'<0.01 mg':value.toLocaleString(undefined,{maximumFractionDigits:2})+' mg';
  return <div className="book-facts">
   <b>{row.batch.servings} equal portions</b>
   <small>{estimate.kind==='theoretical'?'Theoretical per portion, before losses':'Estimated per portion'}</small>
   <span>THC <strong>{amount(estimate.thc?.serving)}</strong></span>
   <span>CBD <strong>{amount(estimate.cbd?.serving)}</strong></span>
  </div>
 }catch{return <small>Check the saved inputs.</small>}
}
function Note({row,save}:{row:Entry;save:(value:string)=>boolean}){
 const [text,setText]=useState(row.memo||''),[status,setStatus]=useState('');
 return <details><summary>{row.memo?'Edit note':'Add a note'}</summary>
  <textarea aria-label={'Note for '+row.recipe.title} maxLength={1000} placeholder="Pan size, texture, what to change…" value={text} onChange={e=>{setText(e.target.value);setStatus('')}}/>
  <button onClick={()=>setStatus(save(text.trim())?'Saved on this device.':'Storage unavailable. Try again.')}>Save note</button>
  <small role="status">{status}</small>
 </details>
}
export function BatchBook<T extends Entry>({rows,open,save,label,send,show}:{rows:T[];open:(row:T)=>void;save:(id:string,text:string)=>boolean;label?:(row:T)=>Card|null;send?:(row:T)=>Card;show?:(card:Card)=>void}){
 const [chosen,choose]=useState<string[]>([]);
 const pair=useRef<HTMLElement>(null);
 useEffect(()=>{if(chosen.length===2)pair.current?.scrollIntoView({block:'center'})},[chosen]);
 const comparable=rows.filter(r=>r.batch&&!r.recipe.preparation);
 const selected=chosen.map(id=>comparable.find(r=>r.id===id)).filter(r=>!!r);
 if(!rows.length)return null;
 return <section className="batch-book">
  {comparable.length>=2&&<>
   <p>{selected.length===2?'Side-by-side comparison':selected.length?'Select another batch.':'Select two batches to compare.'}</p>
   {selected.length===2&&<section ref={pair} aria-label="Batch comparison">
    <div className="book-pair">{selected.map(r=><article key={r.id}><small>{date(r)}</small><h3>{r.recipe.title}</h3><Facts row={r}/><p>{r.memo}</p></article>)}</div>
    <small>Actual amounts vary with preparation and mixing. Estimates are not personal serving advice.</small>
    <button onClick={()=>choose([])}>Clear comparison</button>
   </section>}
  </>}
  {rows.map(row=><article key={row.id}>
   <div className="book-title">{row.recipe.tile!=null&&row.recipe.tile>=0&&<div className={'preset-image tile-'+row.recipe.tile}/>}<div><small>{date(row)}</small><h3>{row.recipe.title}</h3></div></div>
   <Facts row={row}/>
   {row.memo&&<p>{row.memo}</p>}
   <Note row={row} save={value=>save(row.id,value)}/>
   <div className="book-actions">
    <button onClick={()=>open(row)}>Make again →</button>
    {show&&(()=>{const made=label?.(row);if(made)return <button onClick={()=>show(made)}>Make a label</button>;return send?<button onClick={()=>show(send(row))}>Send recipe</button>:null})()}
    {comparable.length>=2&&row.batch&&!row.recipe.preparation&&<button aria-pressed={chosen.includes(row.id)} onClick={()=>choose(ids=>ids.includes(row.id)?ids.filter(id=>id!==row.id):[...ids.slice(-1),row.id])}>{chosen.includes(row.id)?'✓ Selected':'Compare'}</button>}
   </div>
  </article>)}
 </section>
}
