import {calculateBatch,type BatchInput} from './batchCalculation';
import {presets} from './presets';
import {infusionRecipes} from './infusionRecipes';
import {timeLabel} from './recipeMatching';

export type Shareable={title:string;tile?:number;tags?:string[];minutes?:number;servings?:number;ingredients:string[];preparation?:boolean};
export type Card={kind:'recipe'|'label';title:string;tile?:number;pills:string[];facts:string[];numbers:[string,string][];numbersNote:string;ingredients:string[];allergens:string;text:string;name:string};
const hidden=['Preparation','Low carb','One bowl','Beginner'];
const slug=(title:string)=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'recipe';
const amount=(value:number|undefined,unit='mg')=>value===undefined?'Unknown':value>0&&value<0.01?'<0.01 '+unit:value.toLocaleString(undefined,{maximumFractionDigits:value<100?2:0})+' '+unit;
const known=(recipe:Shareable)=>[...presets,...infusionRecipes].find(p=>p.title===recipe.title);
function allergens(recipe:Shareable){
 const found=known(recipe);
 return found?(found.allergens.length?'Contains '+found.allergens.join(', ').toLowerCase()+'.':''):'Check the ingredients for allergens.';
}
export function recipeCard(recipe:Shareable):Card{
 const pills=(recipe.tags||[]).filter(t=>!hidden.includes(t)).slice(0,3);
 const facts=[recipe.minutes?timeLabel(recipe.minutes):'',!recipe.preparation&&recipe.servings?recipe.servings+' servings':''].filter(Boolean);
 return {kind:'recipe',title:recipe.title,tile:recipe.tile,pills,facts,numbers:[],numbersNote:'',ingredients:recipe.ingredients,allergens:allergens(recipe),name:'infusekit-'+slug(recipe.title),
  text:recipe.title+([...pills,...facts].length?'\n'+[...pills,...facts].join(' · '):'')+'\n\nMade with InfuseKit: cleaner edible recipes with a THC & CBD calculator. For adults 21+ where legal.'};
}
// A label for finished food. It repeats the maker's own numbers and says so.
export function labelCard(recipe:Shareable,batch:BatchInput,madeAt:number):Card|null{
 let result:ReturnType<typeof calculateBatch>;
 try{result=calculateBatch(batch)}catch{return null}
 const day=new Date(madeAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 const lossy=result.kind==='theoretical'?'before preparation losses':'';
 const grams=recipe.preparation?batch.preparedYieldGrams:undefined;
 if(recipe.preparation&&!grams)return null;
 const per=(x:{batch:number;serving:number}|null)=>x?(grams?amount(x.batch/grams,'mg/g'):amount(x.serving)):'Unknown';
 const numbers:[string,string][]=[[grams?'THC, est.':'THC per piece, est.',per(result.thc)],[grams?'CBD, est.':'CBD per piece, est.',per(result.cbd)]];
 const facts=[grams?amount(grams,'g')+' made':batch.servings.toLocaleString()+' equal pieces','Made '+day];
 return {kind:'label',title:recipe.title,tile:recipe.tile,pills:[],facts,numbers,numbersNote:lossy?'Estimates '+lossy+', from the maker’s own numbers.':'Estimates from the maker’s own numbers.',ingredients:recipe.ingredients,allergens:allergens(recipe),name:'infusekit-label-'+slug(recipe.title),
  text:recipe.title+' (contains cannabis)\n'+numbers.map(([n,v])=>n.replace(', est.','')+': '+v).join(' · ')+'\nEstimates only. Adults 21+. Keep away from children and pets.\n\nLabel made with InfuseKit'};
}
export function shoppingText(title:string,items:string[]){return 'Shopping list for '+title+'\n'+items.map(x=>'• '+x).join('\n')+'\n\nFrom InfuseKit'}
