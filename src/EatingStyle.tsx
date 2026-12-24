import React from 'react';
import {eatingStyles} from './sampleRecipe';
export function EatingStyle({diet,onToggle,onNext}:{diet:string[];onToggle:(value:string)=>void;onNext:()=>void}){
 return <section className="eating-style">
  <h1>How do you like to eat?</h1>
  <p>Pick any that fit. We’ll show you a recipe to match.</p>
  <div className="style-grid" role="group" aria-label="Ways of eating">
   {eatingStyles.map(name=><button key={name} aria-pressed={diet.includes(name)} onClick={()=>onToggle(name)}><span aria-hidden="true">{diet.includes(name)?'✓':'+'}</span>{name==='Prefer organic'?'Organic ingredients':name}</button>)}
  </div>
  <button className="primary" onClick={onNext}>{diet.length?'Show my recipe':'Show me a classic'} <span aria-hidden="true">→</span></button>
 </section>
}
