import React from 'react';
import {presets,type Preset} from './presets';
import {infusionRecipes} from './infusionRecipes';
import {picksFor,timeLabel,wantedDiets} from './recipeMatching';

export function Home({diet,avoid,onRecipe,onLibrary,onCalculator,onTour,children}:{diet:string[];avoid:string[];onRecipe:(recipe:Preset)=>void;onLibrary:()=>void;onCalculator:()=>void;onTour:()=>void;children:React.ReactNode}){
 const wanted=wantedDiets(diet);
 const picks=picksFor(presets,diet,avoid);
 return <>
  <h1>What sounds good?</h1>
  <section className="home-picks" aria-labelledby="picks-title">
   <div className="row-title"><h2 id="picks-title">{wanted.length?'Picked for how you eat':'Easy to start with'}</h2><button onClick={onLibrary}>See all</button></div>
   {wanted.length>0&&<p className="fine">{wanted.join(' · ')}</p>}
   <div className="pick-row">{picks.map(p=><button key={p.id} onClick={()=>onRecipe(p)}>
    <span className={'preset-image tile-'+p.tile} aria-hidden="true"/>
    <b>{p.title}</b>
    <small>{timeLabel(p.minutes)} · {p.servings} servings</small>
   </button>)}</div>
  </section>
  <button className="calculator-card" onClick={onCalculator}>
   <span><b>Know what’s in every portion</b><small>THC and CBD calculator</small></span><span aria-hidden="true">→</span>
  </button>
  {children}
  <section className="home-infusions" aria-labelledby="infusions-title">
   <h2 id="infusions-title">Make your own butter or oil</h2>
   <div className="infusion-pair">{infusionRecipes.map(p=><button key={p.id} onClick={()=>onRecipe(p)}>
    <span className={'preset-image tile-'+p.tile} aria-hidden="true"/><b>{p.title}</b>
   </button>)}</div>
  </section>
  <button className="text-button" onClick={onTour}>How it works</button>
 </>;
}
