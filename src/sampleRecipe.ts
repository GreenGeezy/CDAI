import {presets,type Preset} from './presets';
import {matchesDiet} from './recipeMatching';
// Shown before the sample. Values are the same diet names used by the kitchen,
// so an answer here is already saved when someone subscribes.
export const eatingStyles=['Lower sugar','Vegan','Gluten-free','Dairy-free','Keto','High protein','Mediterranean','Prefer organic'];
// Photographed recipes, best introduction first.
const order=['almond-cookies','chia-pudding','oat-bites','yogurt-bowl','egg-bites','vegan-cookies','gf-brownies','berry-overnight-oats','banana-oat-cookies','lime-guacamole','olive-oil-hummus','yogurt-berry-bark','crunchy-chickpeas'];
const byId=(id:string)=>presets.find(p=>p.id===id)!;
export type Sample={recipe:Preset;matched:string[]};
export function sampleFor(diet:string[]):Sample{
 const wanted=diet.filter(d=>!['No preference','Prefer organic'].includes(d));
 if(!wanted.length)return {recipe:byId('brownies'),matched:[]};
 const fits=(p:Preset)=>wanted.filter(d=>matchesDiet(p,d));
 // With an unusual mix, use the recipe that fits the most answers and name only
 // the answers it really fits.
 const best=order.map(byId).reduce((a,b)=>fits(b).length>fits(a).length?b:a);
 const matched=fits(best);
 return matched.length?{recipe:best,matched}:{recipe:byId('brownies'),matched:[]};
}
// Three ways to divide the sample, starting from the recipe's own yield.
export function sampleCuts(servings:number):number[]{
 return servings<=6?[servings,servings*2,servings*3]:[Math.ceil(servings/2),servings,servings*2].map(n=>n===32?24:n);
}
