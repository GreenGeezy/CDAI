type Intro = {price:number; periodUnit:string; periodNumberOfUnits:number; cycles:number};
export function freeTrialLabel(intro:Intro|null|undefined, eligible:boolean):string|null{
 if(!eligible||!intro||intro.price!==0)return null;
 const units=intro.periodNumberOfUnits*intro.cycles;
 const unit:Record<string,string>={DAY:'day',WEEK:'week',MONTH:'month',YEAR:'year'};
 if(!unit[intro.periodUnit]||!Number.isInteger(units)||units<1)return null;
 if(intro.periodUnit==='WEEK'&&units===1)return '7-day';
 return `${units}-${unit[intro.periodUnit]}`;
}
// '3-day' -> '3 days', '1-week' -> '1 week'
export function trialDuration(label:string):string{const [count,unit]=label.split('-');return `${count} ${unit}${count==='1'?'':'s'}`}
const headings:[string,string][]=[['Lower sugar','Lower-sugar'],['Vegan','Vegan'],['Keto','Keto'],['Gluten-free','Gluten-free'],['Dairy-free','Dairy-free'],['High protein','High-protein'],['Mediterranean','Mediterranean'],['Paleo','Paleo'],['Vegetarian','Vegetarian']];
// Speaks to the way of eating chosen before the sample. Never a health claim.
export function paywallHeading(diet:string[]=[]){
 const match=headings.find(([name])=>diet.includes(name));
 return (match?match[1]:'Homemade')+' edibles, made your way.';
}
// What InfuseKit Pro unlocks. Copy deliberately states no recipe or AI-request
// counts: the server allowance (convex/allowance.ts) can be raised without an app
// update. Never describe AI recipes as unlimited while an allowance is enforced.
export const proBenefits:[string,string,string][]=[
 ['✓','Recipes for how you eat','Lower sugar, vegan, gluten-free, keto and more.'],
 ['▦','Know what’s in every piece','THC and CBD estimates from your label and batch.'],
 ['✦','Use what’s in your kitchen','Scan or type ingredients. AI usage limits apply.'],
 ['⇄','Make your best batch again','Save notes, compare batches and make labels.'],
];
// Weekly equivalent of a yearly price, in the store currency. Shown only as a
// secondary comparison beside the full billed amount.
export function weeklyEquivalent(price:number|undefined,currencyCode:string|undefined):string|null{
 if(typeof price!=='number'||!Number.isFinite(price)||price<=0||!currencyCode)return null;
 try{return new Intl.NumberFormat(undefined,{style:'currency',currency:currencyCode}).format(Math.ceil(price/52*100)/100)}catch{return null}
}
export function savingsPercent(yearly:number|undefined,weekly:number|undefined):number{
 if(typeof yearly!=='number'||typeof weekly!=='number'||!(weekly>0)||!(yearly>0))return 0;
 return Math.max(0,Math.floor((1-yearly/(weekly*52))*100));
}

type Price = {price:number;priceString:string;currencyCode:string};
export function offerChanged(displayed:Price,fresh:Price,trial:string|null,confirmed:string|null){
 return displayed.price!==fresh.price || displayed.currencyCode!==fresh.currencyCode ||
  displayed.priceString!==fresh.priceString || trial!==confirmed;
}
