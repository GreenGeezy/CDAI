import {notifyFunnel} from './services/telemetry';
import {presets} from './presets';
import {edibleCookingSteps} from './edibleCooking';
const base=presets.find(p=>p.id==='box-brownies')!;
const ingredients=['1 box brownie mix','Butter in the package-specified amount, replacing oil only if the package permits','Eggs and water in the amounts on your package'];
export const starterRecipe={title:'My first brownies',servings:base.servings,tile:base.tile,ingredients,steps:edibleCookingSteps(ingredients,[base.steps[0],'Follow the package directions. If butter substitution is permitted, use the prepared butter mixture for the specified fat; otherwise use matching prepared oil.',...base.steps.slice(2)]),missingIngredients:['Eggs','Water'],note:'Classic example, not adapted to dietary preferences. Check package allergens and fat substitutions. Original recipe draft; cook testing pending.'};
export const starterRecord={id:'onboarding-example-v1',origin:'onboarding-example' as const,recipe:starterRecipe,batch:null};
export function mergeStarter<T extends {id:string}>(records:T[],starter:T):T[]{return records.some(r=>r.id===starter.id)?records:[starter,...records]}
export function funnel(event:string){notifyFunnel(event);try{const key='infusekit-local-funnel-v1';const events=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([...events,{event,at:Date.now()}].slice(-100)))}catch{}}

export const exampleChoices=[{label:"Classic brownies",recipe:starterRecipe},...[["Vegan cookies","vegan-cookies"],["Gluten-free brownies","gf-brownies"],["Keto cookies","almond-cookies"]].flatMap(([label,id])=>{const p=presets.find(p=>p.id===id);return p?[{label,recipe:{title:p.title,servings:p.servings,tile:p.tile,ingredients:p.ingredients,steps:edibleCookingSteps(p.ingredients,p.steps),missingIngredients:[],note:"Example recipe. Check labels for allergens; not automatically adapted to other restrictions."}}]:[]})];
