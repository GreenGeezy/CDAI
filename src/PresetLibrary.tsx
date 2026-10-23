import React,{useState} from 'react';
import {presets,type Preset} from './presets';
export function PresetLibrary({onSelect}:{onSelect:(recipe:Preset)=>void}){
 const [search,Search]=useState(''),[tag,Tag]=useState('All');
 const tags=['All','Beginner','No oven','One bowl','Vegan','Vegetarian','Keto','Paleo','Carnivore','Mediterranean','Gluten-free','Dairy-free'];
 const found=presets.filter(p=>(tag==='All'||p.tags.includes(tag))&&`${p.title} ${p.tags.join(' ')} ${p.ingredients.join(' ')}`.toLowerCase().includes(search.toLowerCase().trim()));
 return <><h1>Find your next favorite.</h1><label className="field">Search recipes<input type="search" placeholder="Cookies, keto, peanut butter…" value={search} onChange={e=>Search(e.target.value)}/></label><div className="chips" aria-label="Diet filters">{tags.map(t=><button key={t} aria-pressed={tag===t} className={tag===t?'selected':''} onClick={()=>Tag(t)}>{t}</button>)}</div><div className="preset-grid">{found.map(p=><button className="preset-card" key={p.id} onClick={()=>onSelect(p)}>{p.tile>=0&&<div className={'preset-image tile-'+p.tile} role="img" aria-label={'Illustrative '+p.title}/>}<div className="preset-copy"><span>{p.minutes} min · {p.servings} servings</span><h2>{p.title}</h2><div className="preset-tags">{p.tags.slice(0,2).map(t=><small key={t}>{t}</small>)}</div></div></button>)}</div>{!found.length&&<div className="empty-card">No matches yet. Try another ingredient or diet.</div>}<p className="fine">Illustrative images. Original recipe drafts; kitchen testing pending. Check every label for allergens.</p></>;
}
