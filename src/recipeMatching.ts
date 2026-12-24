import {presets,type Preset} from './presets';
export const matchesDiet=(p:Preset,d:string):boolean=>d==='Pescatarian'||d==='Vegetarian'?p.tags.includes('Vegetarian')||p.tags.includes('Vegan'):d==='Lower sugar'?p.tags.includes('Lower sugar'):d==='High protein'?['egg-bites','yogurt-bowl'].includes(p.id):p.tags.includes(d);
export const timeLabel=(minutes:number):string=>minutes<120?minutes+' min':Math.round(minutes/60*2)/2+' hr';
// Ways of eating that can be matched to a recipe. Organic describes shopping.
export const wantedDiets=(diet:string[]):string[]=>diet.filter(d=>!['No preference','Prefer organic'].includes(d));
export const fitsAll=(p:Preset,wanted:string[],avoid:string[]):boolean=>wanted.every(d=>matchesDiet(p,d))&&!p.allergens.some(a=>avoid.includes(a));
// Home suggestions: best diet fit first, and never a recipe with an avoided allergen.
export function picksFor(all:Preset[],diet:string[],avoid:string[],count=6):Preset[]{
 const wanted=wantedDiets(diet),safe=all.filter(p=>fitsAll(p,[],avoid));
 if(!wanted.length)return safe.slice(0,count);
 const score=(p:Preset)=>wanted.filter(d=>matchesDiet(p,d)).length;
 const full=safe.filter(p=>score(p)===wanted.length);
 return (full.length?full:safe.filter(p=>score(p)>0).sort((a,b)=>score(b)-score(a))).slice(0,count);
}
function rankedRecipes(raw:string):Preset[]{
 let input:{pantry?:unknown;diet?:unknown;avoid?:unknown;other?:unknown}={pantry:raw};
 try{const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))input=parsed}catch{}
 const pantry=typeof input.pantry==='string'?input.pantry.toLowerCase():'';
 const diets=(Array.isArray(input.diet)?input.diet:typeof input.diet==='string'?[input.diet]:[]).filter((x):x is string=>typeof x==='string'&&x!=='No preference');
 const avoid=(Array.isArray(input.avoid)?input.avoid:[]).filter((x):x is string=>typeof x==='string');
 const candidates=presets.filter(p=>diets.every(d=>matchesDiet(p,d))&&!p.allergens.some(a=>avoid.some(v=>v.toLowerCase()===a.toLowerCase())));
 if(!candidates.length)return [];
 const tokens=[...new Set((pantry.match(/[a-z]{3,}/g)||[]).map(word=>word.replace(/s$/, '')))];
 const score=(p:Preset)=>{const matches=tokens.reduce((total,token)=>total+(p.ingredients.some(i=>i.toLowerCase().includes(token))?1:0),0);const specialtyMissing=p.ingredients.filter(i=>(/gluten-free.*flour/i.test(i)&&!pantry.includes('gluten-free'))||(/erythritol/i.test(i)&&!pantry.includes('erythritol'))||(/sugar-free.*chips/i.test(i)&&!pantry.includes('sugar-free'))).length;return (matches-specialtyMissing*2)/Math.max(p.ingredients.length,1)};
 return [...candidates].sort((a,b)=>score(b)-score(a)||a.minutes-b.minutes);
}
export function recipeSuggestions(raw:string):Preset[]{return rankedRecipes(raw).slice(0,3)}
// The deployed backend only accepts templates it already knows.
export function cloudTemplate(raw:string):string{return rankedRecipes(raw).find(p=>!p.local)?.id||'auto'}

export function selectRecipeTemplate(raw:string):Preset{const match=recipeSuggestions(raw)[0];if(!match)throw Error('No recipe matches all selected diets and exclusions. Adjust your choices to continue.');return match}
export function missingIngredients(recipe:Preset,pantry:string):string[]{const words=(pantry.toLowerCase().match(/[a-z]{3,}/g)||[]).map(x=>x.replace(/s$/,''));return recipe.ingredients.filter(ingredient=>/amounts printed|package directs/i.test(ingredient)||!words.some(word=>ingredient.toLowerCase().includes(word)))}
