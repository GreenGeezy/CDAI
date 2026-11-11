type Intro = {price:number; periodUnit:string; periodNumberOfUnits:number; cycles:number};
export function freeTrialLabel(intro:Intro|null|undefined, eligible:boolean):string|null{
 if(!eligible||!intro||intro.price!==0)return null;
 const units=intro.periodNumberOfUnits*intro.cycles;
 const unit:Record<string,string>={DAY:'day',WEEK:'week',MONTH:'month',YEAR:'year'};
 if(!unit[intro.periodUnit]||!Number.isInteger(units)||units<1)return null;
 return `${units}-${unit[intro.periodUnit]}`;
}
// '3-day' -> '3 days', '1-week' -> '1 week'
export function trialDuration(label:string):string{const [count,unit]=label.split('-');return `${count} ${unit}${count==='1'?'':'s'}`}
export function paywallHeading(_hasPreferences?:boolean){
 return 'Turn what’s in your kitchen into edibles you’ll love.';
}
// What InfuseKit Pro unlocks. Copy deliberately states no recipe or AI-request
// counts: the server allowance (convex/allowance.ts) can be raised without an app
// update. Never describe AI recipes as unlimited while an allowance is enforced.
export const proBenefits:[string,string,string][]=[
 ['✨','Custom AI recipes, made for your kitchen','Built around the ingredients you already have'],
 ['📷','Snap your pantry, skip the typing','Photo-to-ingredient scanning you review before cooking'],
 ['🌿','Recipes that fit how you eat','Vegan, keto, gluten-free, lower sugar and more'],
 ['📖','Save every recipe and batch','Keep each favorite with its THC & CBD estimate'],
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
