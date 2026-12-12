import {PortionMap} from './PortionMap';
import React,{useState} from 'react';
import {calculateBatch} from './batchCalculation';
import {starterRecipe,funnel} from './starterRecipe';

export function FirstBatch({pro,plans,free,explore}:{pro:boolean;plans:()=>void;free:()=>void;explore:()=>void}){
 const [pieces,setPieces]=useState(starterRecipe.servings);
 const estimate=calculateBatch({form:'prepared',basis:'mg/g',label:{thc:2,cbd:1},amount:10,servings:pieces});
 return <section className="first-batch">
  <div className="match-photo">
   <img src="/images/brownies.jpg" alt="Illustration of a finished batch of brownies"/>
   <span>Sample recipe</span>
  </div>
  <h1>Brownies</h1>
  <p>Sample pantry · Brownie mix, butter, eggs & water</p>
  <div className="portion-card">
   <div className="portion-title"><b>Equal pieces</b>
    <div>{[8,16,24].map(count=><button key={count} aria-pressed={pieces===count} onClick={()=>{setPieces(count);funnel('sample_portions_changed')}}>{count}</button>)}</div>
   </div>
   <PortionMap count={pieces}/><div className="portion-data" aria-live="polite" aria-atomic="true">
    <span>Est. THC per piece<b>{estimate.thc?.serving.toFixed(2)} mg</b></span>
    <span>Est. CBD per piece<b>{estimate.cbd?.serving.toFixed(2)} mg</b></span>
   </div>
   <small>Sample batch · 20 mg THC and 10 mg CBD total. Estimates vary with mixing. No serving size is recommended.</small>
  </div>
  <button className="primary" onClick={plans}>{pro?'Open my Pro kitchen':'See Pro plans'} <span aria-hidden="true">→</span></button>
  {!pro&&<button className="text-button" onClick={free}>Continue for free</button>}
  <details><summary>See ingredients & steps</summary>
   <ul>{starterRecipe.ingredients.map(x=><li key={x}>{x}</li>)}</ul>
   <ol>{starterRecipe.steps.map(x=><li key={x}>{x}</li>)}</ol>
   <p>{starterRecipe.note}</p>
   <button className="secondary-button" onClick={explore}>Explore more examples</button>
  </details>
 </section>
}
