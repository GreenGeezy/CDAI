import {PortionMap} from './PortionMap';
import React from 'react';
import {calculateBatch} from './batchCalculation';
import {sampleCuts,type Sample} from './sampleRecipe';

export function FirstBatch({sample,plans,pieces,onCut}:{sample:Sample;plans:()=>void;pieces:number;onCut:(count:number)=>void}){
 const {recipe,matched}=sample;
 const estimate=calculateBatch({form:'prepared',basis:'mg/g',label:{thc:2,cbd:1},amount:10,servings:pieces});
 return <section className="first-batch">
  <div className="match-photo">
   <div className={'preset-image tile-'+recipe.tile} role="img" aria-label={'Illustrative '+recipe.title}/>
   <span>Interactive sample</span>
  </div>
  <h1>{recipe.title}</h1>
  {matched.length>0&&<ul className="match-tags" aria-label="Matches your choices">{matched.map(name=><li key={name}>✓ {name}</li>)}</ul>}
  <p className="made-with"><b>Made with</b> {recipe.ingredients.join(', ')}.{recipe.allergens.length>0&&<> <b>Contains</b> {recipe.allergens.join(', ').toLowerCase()}.</>}</p>
  <div className="portion-card">
   <div className="portion-title"><b>Equal portions</b>
    <div role="group" aria-label="Number of equal portions">{sampleCuts(recipe.servings).map(count=><button key={count} aria-pressed={pieces===count} onClick={()=>onCut(count)}>{count}</button>)}</div>
   </div>
   <PortionMap count={pieces}/><div className="portion-data" aria-live="polite" aria-atomic="true">
    <span>Est. THC per portion<b key={pieces}>{estimate.thc?.serving.toFixed(2)} mg</b></span>
    <span>Est. CBD per portion<b key={pieces}>{estimate.cbd?.serving.toFixed(2)} mg</b></span>
   </div>
   <small>Sample batch · 20 mg THC and 10 mg CBD in total. Mixing affects estimates. No serving size is recommended.</small>
  </div>
  <button className="primary" aria-describedby="next-step" onClick={plans}>Make this recipe <span aria-hidden="true">→</span></button>
  <p id="next-step" className="fine centered">Subscription required. See plans next.</p>
 </section>
}
