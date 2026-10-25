type Intro = {price:number; periodUnit:string; periodNumberOfUnits:number; cycles:number};
export function freeTrialLabel(intro:Intro|null|undefined, eligible:boolean):string|null{
 if(!eligible||!intro||intro.price!==0)return null;
 const units=intro.periodNumberOfUnits*intro.cycles;
 const unit:Record<string,string>={DAY:'day',WEEK:'week',MONTH:'month',YEAR:'year'};
 if(!unit[intro.periodUnit]||!Number.isInteger(units)||units<1)return null;
 return `${units}-${unit[intro.periodUnit]}`;
}
export function paywallHeading(hasPreferences:boolean){
 return 'Make your next edible your own.';
}
