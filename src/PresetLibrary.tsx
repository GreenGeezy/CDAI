import {infusionRecipes} from './infusionRecipes';
import React,{useState} from 'react';
import {presets,type Preset} from './presets';
import {fitsAll,timeLabel,wantedDiets} from './recipeMatching';

const filters=['Lower sugar','Vegan','Gluten-free','Dairy-free','Keto','Paleo','Mediterranean','Vegetarian','Carnivore','No oven','Beginner','One bowl','Preparation'];

function Cards({recipes,onSelect}:{recipes:Preset[];onSelect:(recipe:Preset)=>void}){
 return <div className="preset-grid">{recipes.map(p=>{
  const preparation=p.tags.includes('Preparation');
  return <button className="preset-card" key={p.id} onClick={()=>onSelect(p)}>
   <div className={'preset-image tile-'+p.tile} role="img" aria-label={'Illustrative '+p.title}/>
   <div className="preset-copy"><span>{preparation?'Step-by-step guide':timeLabel(p.minutes)+' · '+p.servings+' servings'}</span><h2>{p.title}</h2>
    <div className="preset-tags">{p.tags.filter(t=>t!=='Preparation').slice(0,2).map(t=><small key={t}>{t}</small>)}</div></div>
  </button>;
 })}</div>;
}
export function PresetLibrary({onSelect,start='All',diet=[],avoid=[]}:{onSelect:(recipe:Preset)=>void;start?:string;diet?:string[];avoid?:string[]}){
 const [search,Search]=useState(''),[tag,Tag]=useState(start);
 const wanted=wantedDiets(diet);
 // The visitor's own ways of eating come first in the filter row.
 const tags=['All',...filters.filter(t=>wanted.includes(t)),...filters.filter(t=>!wanted.includes(t))];
 const words=search.toLowerCase().trim();
 const found=[...infusionRecipes,...presets].filter(p=>(tag==='All'||p.tags.includes(tag))&&`${p.title} ${p.tags.join(' ')} ${p.ingredients.join(' ')}`.toLowerCase().includes(words));
 const browsing=!words&&tag==='All';
 const fits=browsing&&(wanted.length||avoid.length)?presets.filter(p=>fitsAll(p,wanted,avoid)):[];
 const more=presets.filter(p=>!fits.includes(p));
 return <><h1>Recipes</h1>
  <label className="field library-search"><span className="sr-only">Search recipes</span><input type="search" placeholder="Search cookies, keto, oats…" value={search} onChange={e=>Search(e.target.value)}/></label>
  <div className="chips chip-row" role="group" aria-label="Diet filters">{tags.map(t=><button key={t} aria-pressed={tag===t} className={tag===t?'selected':''} onClick={()=>Tag(t)}>{t==='Preparation'?'Butter & oil':t}</button>)}</div>
  {browsing?<>
   {fits.length>0&&<><h2 className="library-title">Fits how you eat</h2><Cards recipes={fits} onSelect={onSelect}/></>}
   <h2 className="library-title">Make your own butter or oil</h2><Cards recipes={infusionRecipes} onSelect={onSelect}/>
   {more.length>0&&<><h2 className="library-title">{fits.length?'More recipes':'All recipes'}</h2><Cards recipes={more} onSelect={onSelect}/></>}
  </>:<Cards recipes={found} onSelect={onSelect}/>}
  {!browsing&&!found.length&&<div className="empty-card">No matches yet. Try another ingredient or diet.</div>}
  <p className="fine">{tag==='Lower sugar'&&'Lower sugar means made without added sugar, honey or syrup. '}Check every label for allergens.</p>
  <details className="about-recipes"><summary>About these recipes</summary><p>Photos are illustrative. Recipes are InfuseKit originals and have not been independently kitchen-tested. Ovens, pans and brands vary, so check for doneness and adjust to taste.</p></details>
 </>;
}
