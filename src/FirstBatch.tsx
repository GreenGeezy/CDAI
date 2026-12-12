import {PortionMap} from './PortionMap';
import React from 'react';
import {calculateBatch} from './batchCalculation';


export function FirstBatch({plans,pieces,onCut}:{plans:()=>void;pieces:number;onCut:(count:number)=>void}){
 const estimate=calculateBatch({form:'prepared',basis:'mg/g',label:{thc:2,cbd:1},amount:10,servings:pieces});
 return <section className="first-batch">
  <div className="match-photo">
   <img src="/images/brownies.jpg" alt="Illustration of a finished batch of brownies"/>
   <span>Interactive sample</span>
  </div>
  <h1>One pan, {pieces} pieces.</h1>
  <p>Try a different cut to see the estimate per piece.</p>
  <div className="portion-card">
   <div className="portion-title"><b>Equal pieces</b>
    <div role="group" aria-label="Number of equal pieces">{[8,16,24].map(count=><button key={count} aria-pressed={pieces===count} onClick={()=>onCut(count)}>{count}</button>)}</div>
   </div>
   <PortionMap count={pieces}/><div className="portion-data" aria-live="polite" aria-atomic="true">
    <span>Est. THC per piece<b key={pieces}>{estimate.thc?.serving.toFixed(2)} mg</b></span>
    <span>Est. CBD per piece<b key={pieces}>{estimate.cbd?.serving.toFixed(2)} mg</b></span>
   </div>
   <small>Whole pan · 20 mg THC and 10 mg CBD. Mixing affects estimates. No serving size is recommended.</small>
  </div>
  <button className="primary" aria-describedby="next-step" onClick={plans}>Create my first batch <span aria-hidden="true">→</span></button>
  <p id="next-step" className="fine centered">Subscription required. See plans next.</p>
 </section>
}
