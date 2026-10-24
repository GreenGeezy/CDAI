import {presets,type Preset} from './presets';
export function selectRecipeTemplate(raw:string):Preset{
 let input:{pantry?:unknown;diet?:unknown;avoid?:unknown;other?:unknown}={pantry:raw};
 try{const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))input=parsed}catch{}
 const pantry=typeof input.pantry==='string'?input.pantry.toLowerCase():'';
 const diets=(Array.isArray(input.diet)?input.diet:typeof input.diet==='string'?[input.diet]:[]).filter((x):x is string=>typeof x==='string'&&x!=='No preference');
 const avoid=(Array.isArray(input.avoid)?input.avoid:[]).filter((x):x is string=>typeof x==='string');
 const compatible=(p:Preset,d:string)=>d==='Pescatarian'||d==='Vegetarian'?p.tags.includes('Vegetarian')||p.tags.includes('Vegan'):d==='Lower sugar'?p.tags.includes('Keto'):d==='High protein'?['egg-bites','yogurt-bowl'].includes(p.id):p.tags.includes(d);
 const candidates=presets.filter(p=>diets.every(d=>compatible(p,d))&&!p.allergens.some(a=>avoid.some(v=>v.toLowerCase()===a.toLowerCase())));
 if(!candidates.length)throw Error('No recipe matches all selected diets and exclusions. Adjust your choices to continue.');
 const tokens=[...new Set(pantry.match(/[a-z]{3,}/g)||[])];
 const score=(p:Preset)=>{const matches=tokens.reduce((total,token)=>total+(p.ingredients.some(i=>i.toLowerCase().includes(token))?1:0),0);const specialtyMissing=p.ingredients.filter(i=>(/gluten-free.*flour/i.test(i)&&!pantry.includes('gluten-free'))||(/erythritol/i.test(i)&&!pantry.includes('erythritol'))||(/sugar-free.*chips/i.test(i)&&!pantry.includes('sugar-free'))).length;return (matches-specialtyMissing*2)/Math.max(p.ingredients.length,1)};
 return [...candidates].sort((a,b)=>score(b)-score(a)||a.minutes-b.minutes)[0];
}
